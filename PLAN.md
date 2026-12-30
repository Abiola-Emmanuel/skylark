# School website

**Current phase:** 4, Foundation. Plan and royal blue design approved 2026-12-29. Milestone 1: steps 1 to 5 are done and checked. The site is live at https://skylark-delta.vercel.app, and `main` is the live branch. Step 5, the contact and visit forms, is live and tested. Step 6 is built and waiting for the user's check. Milestone 2: the database step is written and tested on a local database. The user has not confirmed running it on Supabase yet. The login pages (step 2) are built and tested against a pretend Supabase. Waiting for the user to change the Supabase settings and test with a real email. The admin area (step 4) is built and tested the same way. Waiting for the user to run its SQL and test it. Milestone 3, step 1: the portal database and the admin pages that set it up are built, and tested on a local database with a pretend Supabase. File storage could only be tested by its rules, not with a real upload. Waiting for the user to run its SQL and test it.

## Goal
1. Finish with a set of copy-and-paste feature folders ("parts") that make the next client gig faster.
2. Build a practice school website that uses, tests and proves those parts.

## Decisions
- Practice project. A made-up secondary school in Nigeria (JSS1 to SS3, three terms). Name: Skylark College.
- Claude in the user's VS Code terminal writes the code. The planning chat gives prompts and checks results.
- Stack: Next.js, Supabase, Vercel.
- Order: public site first, then login, then the portal.
- Look: chosen by the user, see Look below.
- The user does all commits, merges and pushes.

## How a part works
Each feature is one folder in `C:/Users/HP/.claude/skills/site-playbook/parts/`:
- **Logic:** the code that does the work. No design in it. Normally copied unchanged.
- **Plain example page:** shows how to connect a design to the logic. Restyled for each client.
- **SQL file**, if it needs a table, including who may read and change it.
- **README:** what to install, which keys to set, how to use it, what is unfinished.

Keys are never in a part. Each new project has its own Supabase project and `.env.local`.

## Parts
| Part | Status | Used in the school site for |
|---|---|---|
| `visitor-forms` (contact form, booking form, server checks, server connection to Supabase, email sending) | Saved in step 6. Tried in an empty app | Contact page, Book a visit |
| `login` (with logout, page protection) | Have it, inside `supabase-login`. Split out | Portal |
| `sign-up` (with email confirmation) | Half done: shares the login form, no confirmation | Portal |
| `password-reset` | New | Portal |
| `roles` (student, teacher, admin) | Have admin only (`admin-access`). Extend | Portal |
| `file-upload` (and safe download) | New | Teachers' notes |
| `announcements` (add, edit, hide, delete) | New | Portal, and news or blog on other sites |

A part is saved only after it works in the school site.

## Journeys
**Visitor:** lands on Home, looks at About, Academics and Gallery, then books a visit (picks a date, leaves name, phone and email) or sends a message. Sees a confirmation.

**Student:** signs up, confirms the email, waits for the admin's approval, logs in, then sees their own grades, subjects, timetable, notes and announcements.

**Teacher:** signs up and is approved the same way, then enters grades, uploads notes and posts announcements for the classes they teach.

**School admin:** sees visit requests and messages, approves accounts and sets each person's role, class and subjects.

## Risky rules
- A student sees only their own grades. Only the teacher of that class and subject can change them. The database enforces both.
- A new account can see nothing but its own profile until the admin approves it. Nobody can choose their own role or class: anything the browser sends except the name is ignored.
- Losing a role or a teaching job ends access at once, because the database reads both again for every request.
- A grade belongs to the class where it was earned, also after the student moves. A subject, class or person that has grades cannot be deleted.
- A note's file opens only for someone who can read the note. Both use the same rule.
- The school always keeps an admin. An admin cannot remove their own admin role, and the database refuses to remove the last one.

## Not in this version
- Online admission form: parents can only book a visit or send a message.
- School fees and payments: nobody can pay on the site.
- Parent accounts: parents cannot see grades unless the student shows them.
- Assignments, attendance, quizzes and printable report cards.

## Milestones
1. Public site: Home, About, Academics, Gallery, Contact, Book a visit. Saves `visitor-forms`.
2. Accounts: login, sign-up, password reset, roles and approval. Saves those four parts.
3. Portal: grades, subjects, timetable, notes, announcements. Saves `file-upload`, `announcements`.
4. Proof: start an empty app and add login using only the saved folders. Fix whatever was missing.

### Milestone 1 steps
Each step is one prompt. Check it before starting the next.
1. Project setup, theme file, header, footer and Home hero. Local only.
2. GitHub and the first live link on Vercel.
3. Rest of the Home page.
4. About, Academics, Admissions, Gallery, News.
5. Supabase project and connection, then the contact and visit forms with emails.
6. Phone, keyboard and reduced motion check. Save the finished parts.

### Milestone 2 steps
1. Database: classes, profiles, roles and approval. In the Supabase SQL editor, run `supabase/migrations/20261230120000_accounts_and_roles.sql` once, then `supabase/tests/accounts_and_roles.sql`, which must say ALL PASS and keeps nothing.
2. Sign-up, login, password reset, waiting, and empty Portal and Admin pages. Built. The sign-up form sends the name as `full_name`.
3. First admin: after signing up, run `supabase/first-admin.sql` with that person's email.
4. The admin area: overview, people, visit requests and messages. Built. In the Supabase SQL editor, after step 1, run `supabase/migrations/20261230180000_admin_area.sql` once, then `supabase/tests/admin_area.sql`, which must say ALL PASS and keeps nothing.
5. Check, then save the four parts.

### Milestone 3 steps
1. Database, and the admin pages Subjects, Teaching, Timetable, Announcements and School settings. Built. In the Supabase SQL editor, after milestone 2, run `supabase/migrations/20261231090000_portal.sql` once, then `supabase/tests/portal.sql`, which must say ALL PASS and keeps nothing.
2. Teacher pages: enter and publish grades, upload notes, post announcements. Upload each file first, as `class_id/subject_id/random-uuid.pdf` in the bucket `notes`, then add the row in `notes`. To delete, remove the row first, then the file. Check on the server what the file really is, because storage only looks at the type the browser claims.
3. Student pages: grades, subjects, timetable, notes, announcements. Links to files must live for a minute at most, because a link keeps working after someone loses access.
4. Check, then save `file-upload` and `announcements`.

## Look
- **Mood:** clean and professional. White space, big headings and large photos do the work. The only decoration is the big "Skylark" behind the students on Home.
- **Home** follows `design/home-preview.html`, approved by the user. Its sections use the full width of the screen.
- **Other pages** match Home: the same side margins, big headings, colours and movement. Each starts with a very big heading and a short sentence at the lower right. About, Academics and Admissions also have a wide photo under the heading. The header and footer keep their normal width.
- **Gallery** is an uneven grid of the nine photos in rows. The rows, sizes and crops are listed in `src/app/(site)/gallery/page.js`. The cutout of the students is never shown there.
- **Colours:** white and royal blue, with a very pale blue behind some sections. Main buttons are royal blue. Red only for form errors.
- **Fonts:** Bricolage Grotesque for headings, Public Sans for text. Source Serif 4 only for the logo words "Skylark College" in the header and footer.
- **Design files:** `design/home-preview.html` is the approved Home page. `design/opengraph.html` is the link preview picture. `design/photo-sources.md` lists where each photo came from. The other files in `design` show older designs. `design/old-cloth-look.tgz` holds the whole adire cloth version.
- **Drawing:** the school building above the footer, on every page with the visit banner. Home has a photo panel instead. The drawing does not move.
- **Motion:** colour changes on hover, and questions that open smoothly. Pages also move as you scroll, with CSS only (the last block of `globals.css`). On Home the name sinks behind the students, the welcome words darken, the library and art photos uncover, the basketball photo grows, and the line in How to join draws itself (on Admissions too). On the other pages the photo under the heading opens from the side margins to the full width, and the photos in About and Gallery uncover as on Home. With reduced motion on, or in a browser without scroll movement, everything shows without moving.
- **Photos** are in full colour. They are all AI-made pictures, not real students, and are listed once in `src/content/photos.js`. Replace them with the school's own for a real client.
- **Numbers** must be true of the site: 6 classes, 3 senior departments, 3 terms. No invented ratings or reviews.
- **Wording:** plain, professional school English, like real Nigerian school sites. No clever or unusual phrases. The approved Home preview sets the words on Home.
- **Home sections, in order:** hero, welcome words, library and art photos, academics, basketball photo, news ("This term"), how to join, questions, visit panel, footer.
- Colours, corner sizes and fonts are named once in one theme file, so a new client means changing that file.
- Rejected: the adire cloth design. The user wants white and royal blue, clean and professional.
- Rejected: the bright orange, purple and yellow design with the student on a pencil (`design/old-playful.png`). Too childish for a secondary school.

## Pages
| Page | Its one job | Milestone |
|---|---|---|
| Home | Get the visitor to book a visit | 1 |
| About | Show what the school stands for | 1 |
| Academics | List junior subjects and the three senior departments | 1 |
| Admissions | Explain how to join, and answer common questions | 1 |
| News | List news and events | 1 |
| Gallery | Show school life in pictures | 1 |
| Contact | Send a message | 1 |
| Book a visit | Ask for a date | 1 |
| Log in, Sign up, Confirm email, Get a new link, Forgot password, Reset password | One page each | 2 |
| Waiting for approval | Tell a new user what happens next | 2 |
| Admin | Requests, messages and people. In milestone 3 also subjects, teaching, timetable, announcements and school settings | 2, 3 |
| Student portal | Grades, subjects, timetable, notes, announcements | 3 |
| Teacher portal | Enter grades, upload notes, post announcements | 3 |

## Data
| Table | Holds | Who can see and change it |
|---|---|---|
| `visit_requests` | name, phone, email, date, class of interest, note, status | Saved by our server only. Admin reads, changes the status, and deletes |
| `contact_messages` | name, email, message, handled or not | Saved by our server only. Admin reads, changes the handled mark, and deletes |
| `form_sends` | keyed hash of the sender's address, time. Rows older than an hour are deleted at the next send | Our server only |
| `profiles` | name, role, class, created date. Role is empty until approved. Only a student has a class, and must have one | Each person reads their own. Admin reads all, and sets name, role and class. Emails stay in `auth.users`: only an admin gets them, through the function `people()`. Teachers read the students in the classes they teach now |
| `classes` | names, in order | Approved people read. Nobody changes them yet. Later: admin |
| `subjects` | names | Students read those of their class and of their own published grades. Teachers read those they teach. Admin reads all and changes |
| `teaching` | class, subject, teacher. One teacher for each subject in each class | That teacher and admin read. Admin changes |
| `school_settings` | one row: school year and term now | Teachers and admin read. Admin changes |
| `grades` | student, subject, class where it was earned, school year, term, test score (0 to 40), exam score (0 to 60), total (worked out), published or draft | Student reads own published ones. That class and subject's teacher reads and changes all, and deletes drafts. Admin reads |
| `timetable` | class, day (Monday to Friday), period (1 to 8), subject, and its teacher (copied from `teaching` by the database) | Students of that class read. Teachers read their own lessons. Admin reads all and changes |
| `notes` | class, subject, title, address of the file | Students in that class read. Their subject teacher adds, renames and deletes. Admin has no access |
| `announcements` | title, text, class (empty means everyone), hidden or not, writer | Approved people it is meant for read, unless hidden. Teachers post to classes they teach and change their own. Admin does everything |

- Every table has row level security on.
- One grade per student, subject, school year and term. The database refuses a second one and any score out of range.
- Note files sit in the private storage bucket `notes`: PDF, Word, PowerPoint, JPG, PNG or WebP, 10 MB at most. They open through short-lived links.
- A visit is a request, not a fixed slot. The school confirms by phone or email, so nothing can be double-booked.
- Public forms are checked on the server, with a hidden trap field for bots and a limit on repeat sends.

## Admin can
| Item | Add | Edit | Hide | Delete |
|---|---|---|---|---|
| Visit requests, messages | no | status only | no | yes |
| People | no, they sign up | name, role, class | remove access | only while waiting |
| Subjects, teaching | yes | yes | no | only if nothing uses it |
| Timetable | yes | yes | no | yes |
| School year and term | no | yes | no | no |
| Classes | no, the six are fixed | no | no | no |
| Announcements | yes | yes | yes | yes |

Every new request and message also arrives by email.

## Emails
- To the school: new visit request, new contact message. The visitor sees a confirmation on the page, not by email.
- To users: confirm your email, reset your password, your account is approved.
- Sender: a separate Gmail account with an app password, for practice only. Steps are in the `supabase-login` README.

## Login rules
- The logic is in `src/lib/auth` and `src/lib/forms/account.js`. The pages only show it.
- Every private page starts with `requirePerson("/portal")`, or `/admin` or `/waiting`. It asks Supabase who the person is and reads their role. `src/proxy.js` renews the login and sends anyone who is not logged in to Log in, before the page starts. It does not check roles.
- After login: no role goes to `/waiting`, student and teacher to `/portal`, admin to `/admin`. The server picks the page from this fixed list, never from the web address.
- Emailed links open a page. Only its button uses the link up.
- Sign-up, new link and forgot password answer before asking Supabase, so neither the words nor the speed show whether an email has an account. If an email fails to send, only the server log says so.
- Limits are 20 an hour from one address, counted apart for sign-up, new link, forgot password and login. Login also counts each email apart, because a whole school can share one address.
- A password reset logs out every device, also the one used for the reset.

## Admin area
- **Three layers:** `src/app/api/admin` only receives and answers, `src/server/admin` holds the logic, and the database rules are the last guard. The pages in `src/app/admin` call the routes with axios.
- **One check for all:** every private route is made with `privateRoute(["admin"], action)` from `src/lib/auth/privateRoute.js`. It checks the login, the role and that the request came from our site. A test fails if an admin route or page skips its check. The portal can use it with `["student", "teacher"]`.
- **Whose session:** the admin's own, so the database rules also apply. The secret key is used only to delete a waiting account, after checking both people again.
- **Input:** checked by `src/lib/forms/admin.js`, in the browser and again on the server.
- **Answers:** 200 done, 400 unreadable, 401 not logged in, 403 not allowed, 404 not there, 405 wrong method, 409 changed by someone else or against a rule, 422 wrong input, 500 our fault. Every failure from our code is `{ message }`, plus `{ errors }` by field when the input is wrong. Nothing private is kept in a cache.
- **Two admins at once:** a change is saved only if the person still has the role the admin saw.
- **Clashes:** the database refuses them, and `changeOne` in `src/server/admin/rows.js` turns the name of the broken rule into plain words.
- **New lists:** `useDone` and `FormDialog` in `src/components/admin` do the dialogs and the message after a change.
- **Approval email:** `src/server/admin/approvedEmail.js`, sent from our Gmail account, not by Supabase. It looks like the files in `supabase/email-templates`, so change them together.

## Routes
| Address | Method | Who | What it does |
|---|---|---|---|
| `/api/admin/overview` | GET | Admin | Counts people waiting, new visit requests and unread messages |
| `/api/admin/people` | GET | Admin | Lists people with a confirmed email. `tab` (waiting, student, teacher, admin), `search`, `page` |
| `/api/admin/people/[id]` | PATCH | Admin | Approves, edits name, role and class, or removes access. Emails a person who is approved |
| `/api/admin/people/[id]` | DELETE | Admin | Deletes an account that is still waiting |
| `/api/admin/subjects` | GET, POST | Admin | Lists subjects from A to Z (`page`), or adds one |
| `/api/admin/subjects/[id]` | PATCH, DELETE | Admin | Renames, or deletes one that nothing uses |
| `/api/admin/teaching` | GET, POST | Admin | Lists the subjects and teachers of a class (`class_id`, `page`), or adds one |
| `/api/admin/teaching/[id]` | PATCH, DELETE | Admin | Changes the teacher, or removes the subject from the class |
| `/api/admin/timetable` | GET, POST | Admin | Reads the week of a class (`class_id`), or adds a lesson |
| `/api/admin/timetable/[id]` | PATCH, DELETE | Admin | Changes the subject of a lesson, or takes it out |
| `/api/admin/announcements` | GET, POST | Admin | Lists announcements, newest first (`page`), or posts one |
| `/api/admin/announcements/[id]` | PATCH, DELETE | Admin | Edits, hides or shows (`hidden`), or deletes |
| `/api/admin/settings` | GET, PATCH | Admin | Reads or changes the school year and term |
| `/api/admin/choices` | GET | Admin | Classes, subjects and teachers for the forms |
| `/api/admin/visits` | GET | Admin | Lists visit requests, newest first. `status`, `page` |
| `/api/admin/visits/[id]` | PATCH | Admin | Changes the status |
| `/api/admin/visits/[id]` | DELETE | Admin | Deletes the request |
| `/api/admin/messages` | GET | Admin | Lists messages, newest first. `show` (all, unread, handled), `page` |
| `/api/admin/messages/[id]` | PATCH | Admin | Marks as handled or unread |
| `/api/admin/messages/[id]` | DELETE | Admin | Deletes the message |
| `/api/auth/sign-up` | POST | Everyone | Makes an account and emails a link |
| `/api/auth/confirm` | POST | Everyone with the emailed link | Confirms the email and logs in |
| `/api/auth/new-link` | POST | Everyone | Emails a new confirmation link |
| `/api/auth/login` | POST | Everyone | Logs in |
| `/api/auth/logout` | POST | Everyone | Logs out this device |
| `/api/auth/forgot-password` | POST | Everyone | Emails a password reset link |
| `/api/auth/reset-password` | POST | Everyone with the emailed link | Saves a new password |
| `/api/contact` | POST | Everyone | Saves a message and emails the school |
| `/api/visit` | POST | Everyone | Saves a visit request and emails the school |

## Changes
- 2026-12-30: portal database and its admin pages. Different from the first plan: the timetable uses periods 1 to 8 instead of times, students no longer see every subject, and a grade keeps its class. An account that has grades or is still in Teaching cannot be deleted. No new packages.
- 2026-12-30: admin area. All pages except admin moved into the folder `src/app/(site)`, so admin can have its own menu instead of the header and footer. Web addresses are the same. `src/proxy.js` now also sends visitors to Log in. The check "nobody can change a name" moved from the first SQL test to the new one, because admins can now. No new packages.
- 2026-12-30: login pages. Adds one package, `@supabase/ssr`, and one page that was not planned, Get a new link. The first half of `handleForm.js` moved to `readForm.js` so the login forms can use it. All forms now also refuse anything sent from another website. Copy both files to the `visitor-forms` part in step 5.
- 2026-12-30: roles are kept in `profiles`, not in a separate `admins` table as in the `admin-access` part. `is_admin()` works the same way. The server's secret key cannot read `profiles` or `classes`, because nothing needs it yet.
- 2026-12-29: all other pages restyled to match Home. Asked for by the user. Wording and forms work as before. One photo list, four new AI-made photos, a new link preview picture, and the Unsplash photos are gone. No new packages.
- 2026-12-29: new Home page, built from `design/home-preview.html`. Asked for by the user. New heading font on every page, six AI-made photos, and movement on scroll. The facts strip, "Why choose us" and the visit banner are gone from Home only. No new packages.
- 2026-12-29: white and royal blue again, instead of the adire cloth. Asked for by the user. The cloth, stencil font, motifs and page animations are gone. New hero heading and Unsplash photos. Forms work as before. No new packages.
- 2026-12-29: new look, indigo cloth instead of royal blue. Asked for by the user, with free choice of style. Only the look changed: wording, forms and pages work as before. No new packages.
- 2026-12-29: the four planned form parts (`supabase-connection`, `send-email`, `contact-form`, `booking-form`) became one folder, `visitor-forms`, because the forms need all four together. One copy is enough.
- 2026-12-29: step 6 adds a link preview picture, `src/app/opengraph-image.png`. It is a fixed picture, so make a new one if the name, slogan or colours change. The site address comes from Vercel (`VERCEL_PROJECT_PRODUCTION_URL`).
- 2026-12-29: step 5 adds a third small table, `form_sends`, which counts sends for the limit of 20 an hour from one address. It is that high because many Nigerian phones share one address. The limit covers both forms together. Kept apart so visit requests and messages hold no trace of the sender's address.
- 2026-12-29: form logic is in `src/lib/forms`, `src/lib/supabase.js`, `src/lib/email.js` and `src/lib/env.js`. They were saved as `visitor-forms` in step 6.
- 2026-12-29: backend in Node.js with ES6 (`import`/`export`, `async`/`await`). Yes. Lives inside Next.js (route handlers in `src/app/api`), not a separate Express server. Logic stays in its own files, away from pages.
- 2026-12-29: axios for requests from our pages to our own API routes. Yes. Supabase calls keep using the Supabase library, which makes its own requests. Adds one package to each part that sends a form.
- 2026-12-29: the user finds the first landing page too thin and its wording odd. More sections and new wording. Adds two pages, Admissions and News. News is written in the code in milestone 1; the admin cannot edit it yet. The user calls the design a starting point, not the final look, so expect visual changes.
- 2026-12-29: the header is a white rounded bar in the centre, on the blue, not a full-width white strip. Yes. Differs from the design files.
- 2026-12-29: design changed to royal blue and white with a school building drawing. Replaces the pencil design. No code existed yet, so nothing is delayed.
