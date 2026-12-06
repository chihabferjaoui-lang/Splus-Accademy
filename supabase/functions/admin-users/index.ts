import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import {
  corsHeaders,
  errorResponse,
  InputError,
  jsonResponse,
  readEmail,
  readJson,
  readText,
} from "../_shared/http.ts";
import { createServiceClient } from "../_shared/service-client.ts";

const BLOCKED_DISPOSABLE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "test.net",
  "fake.com",
  "fakeinbox.com",
  "invalid.com",
  "localhost",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.org",
  "guerrillamail.net",
  "sharklasers.com",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "trashmail.com",
  "throwawaymail.com",
  "getnada.com",
  "dispostable.com",
  "maildrop.cc",
  "mintemail.com",
  "mytemp.email",
  "mohmal.com",
  "emailondeck.com",
  "burnermail.io",
]);

function assertRealTeacherEmail(email: string) {
  const domain = email.split("@")[1] ?? "";
  const tld = domain.split(".").pop() ?? "";
  if (
    !domain ||
    BLOCKED_DISPOSABLE_DOMAINS.has(domain) ||
    tld === "local" ||
    tld === "internal" ||
    tld === "invalid" ||
    tld === "test" ||
    tld === "localhost" ||
    tld.length < 2
  ) {
    throw new InputError("Use a real, non-disposable email address for the teacher account.");
  }
}

function getBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice("Bearer ".length).trim();
}

async function ensureAdmin(request: Request): Promise<{ supabase: any; adminUserId: string }> {
  const token = getBearerToken(request);
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!token || !url || !anonKey) {
    throw new Error("Authentication is not configured for this endpoint.");
  }

  const authenticated = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: userData, error: userError } = await authenticated.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Your session is not valid for this admin action.");
  }

  const serviceClient = createServiceClient();
  const { data: roles, error: rolesError } = await serviceClient
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id);

  if (rolesError) throw rolesError;
  if (!roles?.some((row: { role: string }) => row.role === "admin")) {
    throw new Error("Administrator access is required.");
  }

  return { supabase: serviceClient, adminUserId: userData.user.id };
}

Deno.serve(async (request) => {
  const cors = corsHeaders(request);
  if (request.method === "OPTIONS") {
    return new Response(null, { status: cors ? 204 : 403, headers: cors ?? undefined });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Use POST for this endpoint." }, 405, cors);
  }

  try {
    const body = await readJson(request);
    const action = readText(body, "action", 32, true, 2).toLowerCase();
    const { supabase } = await ensureAdmin(request);

    if (action === "create-user") {
      const email = readEmail(body);
      const password = readText(body, "password", 128, true, 8);
      const fullName = readText(body, "fullName", 120, false, 2);
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName || email },
      });
      if (error) throw error;
      await supabase.from("user_roles").upsert(
        { user_id: data.user.id, role: "admin" },
        { onConflict: "user_id,role" },
      );
      return jsonResponse({ ok: true, user: { id: data.user.id, email: data.user.email } }, 200, cors);
    }

    if (action === "create-teacher") {
      const email = readEmail(body);
      assertRealTeacherEmail(email);
      const password = readText(body, "password", 128, true, 8);
      const fullName = readText(body, "fullName", 120, true, 2);
      const specialization = readText(body, "specialization", 120, false, 0);

      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          role: "teacher",
          specialization,
        },
      });
      if (error) throw error;

      const userId = data.user.id;
      await supabase.from("profiles").upsert(
        { id: userId, full_name: fullName },
        { onConflict: "id" },
      );
      await supabase.from("user_roles").upsert(
        { user_id: userId, role: "teacher" },
        { onConflict: "user_id,role" },
      );

      return jsonResponse({
        ok: true,
        teacher: {
          id: userId,
          email: data.user.email,
          fullName,
          specialization,
          status: "Active",
          createdAt: data.user.created_at ?? new Date().toISOString(),
        },
      }, 200, cors);
    }

    if (action === "list-teachers") {
      const { data: roleRows, error: roleError } = await supabase
        .from("user_roles")
        .select("user_id, created_at")
        .eq("role", "teacher");
      if (roleError) throw roleError;

      const teacherIds = (roleRows ?? []).map((r: { user_id: string }) => r.user_id);
      if (teacherIds.length === 0) {
        return jsonResponse({ ok: true, teachers: [] }, 200, cors);
      }

      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, created_at")
        .in("id", teacherIds);

      const profileMap = new Map<string, { full_name?: string; created_at?: string }>();
      (profiles ?? []).forEach((p: { id: string; full_name?: string; created_at?: string }) => {
        profileMap.set(p.id, p);
      });

      const { data: usersList } = await supabase.auth.admin.listUsers({ page: 1, perPage: 500 });
      const authMap = new Map<string, any>();
      (usersList?.users ?? []).forEach((u: any) => authMap.set(u.id, u));

      const teachers = teacherIds.map((id: string) => {
        const authUser = authMap.get(id);
        const prof = profileMap.get(id);
        return {
          id,
          email: authUser?.email ?? "",
          fullName: prof?.full_name || authUser?.user_metadata?.full_name || "Teacher",
          specialization: authUser?.user_metadata?.specialization || "",
          status: "Active",
          createdAt: prof?.created_at || authUser?.created_at || new Date().toISOString(),
        };
      });

      return jsonResponse({ ok: true, teachers }, 200, cors);
    }

    if (action === "delete-teacher") {
      const userId = readText(body, "userId", 64, true, 10);
      const { data: targetRoles, error: checkErr } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      if (checkErr) throw checkErr;

      if (targetRoles?.some((r: { role: string }) => r.role === "admin")) {
        throw new InputError("Administrator accounts cannot be deleted through the teacher endpoint.");
      }

      await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", "teacher");
      const { error: deleteErr } = await supabase.auth.admin.deleteUser(userId);
      if (deleteErr) throw deleteErr;

      return jsonResponse({ ok: true, deletedId: userId }, 200, cors);
    }

    if (action === "update-email") {
      const userId = readText(body, "userId", 64, true, 10);
      const email = readEmail(body);
      const { data, error } = await supabase.auth.admin.updateUserById(userId, { email });
      if (error) throw error;
      return jsonResponse({ ok: true, user: { id: data.user.id, email: data.user.email } }, 200, cors);
    }

    return jsonResponse({ error: "Unsupported admin action." }, 400, cors);
  } catch (error) {
    return errorResponse(error, cors);
  }
});
