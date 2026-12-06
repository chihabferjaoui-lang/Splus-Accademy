# Iris — S+ Academy Customer Support Module

> **Critical Rule: Iris Is Admin-Side Only**
> - **Never public or student-facing:** Iris must never appear on the public website or student pages (no link, no menu item, no page, and no mention of Iris anywhere in the public or student frontend).
> - **Backend only:** When wired into the app in a later step, Iris lives exclusively in the admin workspace (`admin.html`), as the very last item of the admin sidebar, and only logged-in staff can open it.
> - **Not publicly reachable:** Operational guides must stay outside `public/` and never be served as public pages or linked from any public page (`/docs/*` returns `404` on the server).
> - **Payment isolation via RLS:** Teachers and students must never see `payment.md`, invoices, or payment details. Enforce this with **Supabase Row Level Security** (`public.user_roles` / `public.is_admin()`), not just hidden UI links.
> - **Student FAQ held until requested:** The student-facing FAQ (`faq.md`) is drafted internally only and must **not** be published until explicitly requested in a later step.

---

## Iris Guidelines

### 1. Support Channels & Response Targets
Use only the official S+ Academy contact channels already on the site:
- **Email:** `contact.englishcourse94@gmail.com`
- **WhatsApp / Phone:** `+212 718 613 036` (`https://wa.me/212718613036`)
- **Standard Target Response Time:** Reply within **24 hours** (prioritize immediately right before or during live classes; formal refund reviews follow the Refund Policy's **3 business days** review and **5–10 business days** processing window).

### 2. Flowchart Standard
Every issue has one dedicated flowchart built with these rules:
1. **Mermaid + Plain Text:** Write the chart using Mermaid diagram syntax (`flowchart TD`), followed immediately by a numbered plain-text version of the steps so it remains usable if the diagram does not render.
2. **Start Box:** Open with a clear box naming the problem.
3. **Diamond Decisions:** Use diamond-shaped boxes (`{...}`) for Yes/No questions, with every outgoing arrow clearly labelled `Yes` or `No`.
4. **Clear Outcomes:** End every path in a concrete outcome box (for example: *Resend the Zoom link*, *Issue a refund*, *Escalate to the owner*).
5. **One-Screen Size:** Keep each chart to roughly **6 to 12 boxes**.

### 3. Rules for Every Guide Entry
Each issue entry must clearly state:
- **Role per step:** Who acts at each step (**Student**, **Teacher**, or **Owner (admin)**).
- **Support contact & target time:** Where the student reaches out and expected reply time.
- **Real platform tools only:** Name only existing S+ Academy features (**Student Login**, **Reset Password**, **Student Dashboard**, **Applications**, **Kronos**, **Live Classroom**, **Genius**, **Customers**, and **Owner-only Era**). Never invent non-existent pages or buttons.
- **Ready-to-send reply:** One friendly, professional copy-and-paste reply for the Owner, strictly **under 80 words**.
- **Policy compliance:** Follow the exact S+ Academy **Refund Policy**, **Terms & Conditions**, and **Privacy Policy** on `index.html`. Never promise exceptions or guarantees not allowed by those policies.
- **Owner-only payment rule:** All payment, refund, and invoice troubleshooting belongs strictly to the **Owner (admin)**. Teachers must never view invoices or payment records.

### 4. FAQ Rules (Final Step, Unpublished Draft)
- 20 to 30 questions grouped under the 5 headings (**Access**, **Payment**, **Scheduling**, **Lessons**, **Technical**).
- Short answers in plain English, zero internal/technical jargon, aligned with the Refund Policy, Terms, and Privacy Policy, ready to become a site page only when requested.

### 5. Baseline Guidelines for Pending Topics (Minimum Operational Details)

#### payment · Group 2: Payment (Owner Only — Current Workflow)
- **How payments are handled today:** Until Stripe online checkout is connected, payments, receipts, and refunds are handled in MAD through email (contact.englishcourse94@gmail.com), WhatsApp (+212 718 613 036), Applications, and the owner-only Era invoices page. Only the owner handles payment questions; teachers never open Era or look up invoices.
- **When a student says they paid, but their booking is still unconfirmed:** Ask them to send their payment proof or transfer reference by email or WhatsApp. Match it against Applications and Era, mark the invoice as paid with Record payment, approve the session in Kronos, and send their confirmation and class link within 24 hours.
- **When a student asks for a refund:** Check the official Refund Policy first. A full refund is allowed when requested within 7 days of enrollment and before the first class, if S+ Academy cancels a course, or if a documented technical problem on our side keeps blocking access. After the first class (still within 7 days) with a valid reason, a 50% refund may be considered, or the student can move their credit to a future cohort or program within 12 months. Refunds do not apply for change of mind after classes start, the student's own internet or device trouble, late requests after 7 days, conduct removals, or private tutoring lessons already taught. Always review requests within 3 business days and process approved refunds within 5 to 10 business days.
- **When a student questions an invoice or needs a receipt:** Search for the student by name or customer number in Era, double-check the MAD amount and payment status, open the invoice view to send or fix their receipt, or send a polite payment reminder if a balance is still due.

#### scheduling · Group 3: Scheduling (Owner & Teachers)
- **When a student wants to reschedule:** Check how soon the class starts and what slots are open. Update the session time in Kronos, or move the student's credit to another cohort or program within 12 months.
- **When a student misses a class:** The teacher marks attendance in My Schedule. Explain our attendance terms politely—missed classes caused by student no-shows or home internet issues are non-refundable, though we always help them get ready for the next session.
- **When a teacher is late or does not show up:** Treat this as urgent on WhatsApp (+212 718 613 036). Check in with the teacher right away or reschedule the session in Kronos at no cost or penalty to the student.
- **When there is time zone confusion:** Compare the student's local time against the session time shown in Kronos and their Student Dashboard, then resend the exact date and time with the time zone clearly spelled out.

#### lessons · Group 4: Lessons (Owner & Teachers)
- **When a student cannot find an assigned lesson:** Show them how to open My assigned learning in their Student Dashboard, and have the teacher or owner verify in Genius that the lesson is assigned to their account.
- **When a lesson feels too hard or too easy:** The teacher checks the student's level and recent progress notes, adjusts the exercises in Genius, or speaks with the owner about moving the student to a better-fitting group in Kronos.
- **When a student asks to switch teachers:** The owner handles this directly through Teachers and Kronos so future sessions move smoothly to a new instructor.

#### technical · Group 5: Technical (Owner & Teachers)
- **Audio, video, or connection problems during class:** Walk the student through checking microphone and camera permissions in their browser, refreshing and rejoining with their room code in Live Video Classroom, switching browsers or devices, or using text chat if audio cuts out. Home internet problems are not refundable, while persistent platform errors blocking entry should be passed to the owner right away.

#### faq · Group 6: Student FAQ (Unpublished Internal Draft)
- **Ready only when you choose to publish:** 20 to 30 short, plain-English questions and answers across Access, Payment, Scheduling, Lessons, and Technical—written in friendly student language with no internal tool names, kept private until you ask to put it live.

---

## Iris Guides Index & Order of Work

Build one group at a time and stop after each for review:

| # | Guide | Audience | Scope | Status |
|---|---|---|---|---|
| 1 | [Access](./access.md) | Owner & Teachers | Login failures, password resets, missing Zoom/live links & confirmation emails | Ready for review |
| 2 | [Payment](./payment.md) | **Owner Only** | Paid booking unconfirmed, refund policy & eligibility, invoice disputes & receipts | Waiting on go-ahead |
| 3 | [Scheduling](./scheduling.md) | Owner & Teachers | Rescheduling, missed classes, teacher late/no-show, time zone confusion | Pending |
| 4 | [Lessons](./lessons.md) | Owner & Teachers | Finding assigned lessons, level mismatch (too hard/easy), teacher change requests | Pending |
| 5 | [Technical](./technical.md) | Owner & Teachers | Zoom / live classroom audio, video, and connection problems | Pending |
| 6 | [Student FAQ](./faq.md) | Internal draft (unpublished) | 20–30 plain-English student Q&As under the 5 headings | Pending |
