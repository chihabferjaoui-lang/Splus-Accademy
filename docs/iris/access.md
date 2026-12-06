# Iris — Access Support Guide

**Scope:** Student login problems, password resets, and missing Zoom / live classroom links or confirmation emails.
**Access Level:** Owner (Admin) and Teachers (if a booking is still waiting on payment check, teachers pass it straight to the owner without looking at invoices).
**Support Contact:** contact.englishcourse94@gmail.com | WhatsApp: +212 718 613 036
**Target Response Time:** Reply within 24 hours (answer right away if a class starts within 2 hours).

---

## 1. Student Cannot Log In (Wrong Password, Account Not Found, Unconfirmed Email)

**Handled by:** Student (self-service first), Owner (account verification if they stay stuck).
**Platform features used:** Student Login (Sign in form, Create a student account, Verify your email address / Resend verification code, and Forgot your password?).

```mermaid
flowchart TD
    A[Problem: Student cannot log in] --> B{Did they use a real non-disposable email?}
    B -->|No| C[Student: Create account on Student Login with a real email]
    B -->|Yes| D{Does an account exist for this email?}
    D -->|No| C
    C --> E[Student: Enter 6-digit verification code sent to email]
    D -->|Yes| F{Is the email address verified?}
    F -->|No| G[Student: Check spam folder and click Resend verification code]
    G --> E
    F -->|Yes| H{Is the password accepted?}
    H -->|No| I[Student: Click Forgot your password? to reset]
    H -->|Yes| J[Owner: Check account role and advise within 24h]
    E --> K[Outcome: Email confirmed and Student Dashboard opens]
    I --> K
```

### Plain-Text Steps
1. Make sure the student is on the Student Login page (not the Staff & Teacher sign-in page) and using a real email address, since disposable email addresses are blocked.
2. If they don't have an account yet, they can click Create a student account, enter their name, real email, and a password of at least 8 characters, then type in the 6-digit code sent to their inbox.
3. If their email isn't confirmed yet, the page automatically asks them to Verify your email address. Have them check spam for the 6-digit code or click Resend verification code.
4. If their email is verified but the password isn't working, they can click Forgot your password? to pick a new one.
5. If they still can't get in, they email contact.englishcourse94@gmail.com or message WhatsApp +212 718 613 036. The owner checks their email spelling in Customers or Applications and replies within 24 hours.

### Ready-to-Send Reply (Owner Copy & Paste)
> Hi [Student Name],
>
> Thanks for reaching out to S+ Academy. Please sign in on our Student Login page using the email address you registered with. If you haven't verified your email yet, check your spam folder for our 6-digit verification code or click Resend verification code. If your password isn't working, click Forgot your password? to set a new one. Just reply here if you still need help!
>
> Best regards,
> S+ Academy Support

*(68 words)*

---

## 2. Student Forgot Their Password

**Handled by:** Student (self-service reset), Owner (backup help if the email does not arrive).
**Platform features used:** Student Login ("Forgot your password?") and Reset Password ("Choose a new password").

```mermaid
flowchart TD
    A[Problem: Student forgot their password] --> B[Student: Open Student Login and click Forgot your password?]
    B --> C[Student: Enter account email and submit reset form]
    C --> D{Did the reset link arrive within 10 minutes?}
    D -->|No| E[Student: Check spam/junk and confirm exact registered email]
    E --> F{Still no reset email received?}
    F -->|Yes| G[Owner: Confirm registered email via Email/WhatsApp within 24h]
    F -->|No| H[Student: Open reset link and save new 8+ char password]
    D -->|Yes| H
    G --> B
    H --> I[Outcome: Return to Student Login and sign in]
```

### Plain-Text Steps
1. The student opens Student Login and clicks Forgot your password?.
2. They enter their registered email address, complete any displayed security check, and click Send password reset email.
3. They wait up to 10 minutes and check their Inbox, Promotions, and Spam folders for the S+ Academy reset link.
4. They open the link, enter and confirm a new password of at least 8 characters, and click Update password.
5. If no email arrives, they message contact.englishcourse94@gmail.com or WhatsApp +212 718 613 036. The owner checks which email address is on file in Customers and replies within 24 hours (without ever reading or sharing passwords).

### Ready-to-Send Reply (Owner Copy & Paste)
> Hi [Student Name],
>
> No problem at all! Please go to our Student Login page, click Forgot your password?, and enter your registered email ([email]). You'll get a secure reset link within a few minutes—be sure to check your spam or promotions folder too. Once you pick a new password (at least 8 characters), you can sign straight back in. Let us know if the link doesn't arrive!
>
> Best regards,
> S+ Academy Support

*(70 words)*

---

## 3. Student Did Not Receive the Zoom Link or Confirmation Email

**Handled by:** Student (checks portal & spam), Owner (verifies booking & sends link; owner only checks payment status if unconfirmed), Teacher (shares active live room code only if the class is already confirmed in My Schedule).
**Platform features used:** Student Dashboard (Upcoming schedule, Live Video Classroom, Notifications), Admin Workspace Applications (Booking Requests), Kronos (Schedule), and Live Classroom (Invite link / room code).

```mermaid
flowchart TD
    A[Problem: Missing Zoom link or confirmation email] --> B[Owner: Check Applications and Kronos for booking]
    B --> C{Is the session confirmed in Kronos?}
    C -->|No| D{Has 24h passed since the student booked?}
    D -->|No| E[Owner: Confirm booking is under review within 24h window]
    D -->|Yes| F{Is approval or payment pending?}
    F -->|Yes| G[Owner only: Verify payment in Era or Applications first]
    F -->|No| H[Owner: Approve booking to Kronos and send confirmation]
    C -->|Yes| I[Student: Check spam folder and Student Dashboard Schedule / Live Classroom]
    I --> J{Can the student open the class now?}
    J -->|No| K[Owner or Teacher: Send Live Classroom Invite link or Zoom link]
    J -->|Yes| L[Outcome: Student enters class]
    H --> K
    K --> L
```

### Plain-Text Steps
1. Booking confirmations and class links go out within 24 hours. If the student booked recently, reassure them by email or WhatsApp.
2. The owner checks Applications (Booking Requests) and Kronos (Schedule). If the booking is still pending or waiting on payment confirmation, only the owner verifies payment in Era before approving it into Kronos. If a teacher is asked before class, the teacher checks My Schedule only and passes any missing booking to the owner.
3. Once confirmed, the student checks their spam folder for the confirmation email and signs into their Student Dashboard, where confirmed sessions appear under Upcoming schedule and active classes appear in Live Video Classroom.
4. For quick help before class, the owner (or assigned teacher if already confirmed in My Schedule) copies the Invite link or room code and sends it via contact.englishcourse94@gmail.com or WhatsApp +212 718 613 036.

### Ready-to-Send Reply (Owner Copy & Paste)
> Hi [Student Name],
>
> Your class for [Program] on [Date & Time] is confirmed! You can sign in to your Student Dashboard and join right from Upcoming schedule or Live Video Classroom, or use this direct link / room code: [Link or Room Code]. If our confirmation email isn't in your inbox, please check your spam folder. Message us anytime before class if you need a hand!
>
> Best regards,
> S+ Academy Support

*(70 words)*
