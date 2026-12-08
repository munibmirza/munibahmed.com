# CA Tracker — turning on accounts

The tracker is already built and deployed, and it is **closed until you finish this page**.

Sign-in is required: there is no way into the tracker without an account. Until you
paste your Firebase details in at step 5, every visitor — you included — sees the
sign-in screen with its fields greyed out and the message *"Sign-in is being set up
for this site. Please check back shortly."* Nothing is loaded behind that screen, so
nobody's study data is exposed in the meantime.

To open it up you need a Firebase project of your own. It is free, takes about ten
minutes, and you only do it once.

---

## 1. Create the Firebase project

1. Go to **https://console.firebase.google.com** and sign in with your Google account.
2. Click **Create a project**.
3. Name it `ca-tracker` (or anything — the name is only for you).
4. Google Analytics: **turn it off**. You do not need it and it only adds cookie-consent obligations.
5. Click **Create project**, wait, then **Continue**.

## 2. Register the website

1. On the project overview page, click the **web icon** — `</>` — under *Get started by adding Firebase to your app*.
2. App nickname: `CA Tracker`.
3. Leave **"Also set up Firebase Hosting" unticked** — your site is already on GitHub Pages.
4. Click **Register app**.
5. You will now see a `firebaseConfig = { ... }` block. **Leave this page open**, you need these values in step 5.

## 3. Switch on the sign-in method

1. Left sidebar → **Build → Authentication** → **Get started**.
2. **Sign-in method** tab → **Email/Password** → enable the top toggle → **Save**.
   (Leave "Email link / passwordless" off.)

That is the only one to enable. There is deliberately no "Continue with Google"
button — everyone signs up with an email address and a password of their own, so
nobody needs a Google account to use the tracker and nothing is shared with Google
beyond the hashed password Firebase stores.

## 4. Create the database and lock it down

1. Left sidebar → **Build → Firestore Database** → **Create database**.
2. Choose a location near your users — for Pakistan, `asia-south1` (Mumbai) is the closest. **This cannot be changed later.**
3. Start in **production mode** (NOT test mode — test mode lets anyone read everyone's data).
4. Once created, open the **Rules** tab.
5. Delete what is there, paste in the entire contents of **`firestore.rules`** from this folder, and click **Publish**.

> This step is the one that actually protects your users. The rules say: each signed-in
> person can read and write one document — their own — and nothing else.

**Re-publish the rules whenever `firestore.rules` changes in this repo.** They are not
deployed by `git push`; the console is the only place they live. The file now also covers
the `crns` collection, which is what stops two accounts registering the same CRN. Until
those rules are published that check cannot run: sign-up still works, duplicates simply
are not caught, and the browser console says so.

## 5. Paste your config into the site

Open **`tracker/firebase-config.js`** in this repo and replace the six `PASTE_…`
placeholders with the values from the box you left open in step 2:

```js
window.CA_FIREBASE = {
  apiKey:            "AIza…",
  authDomain:        "ca-tracker-xxxxx.firebaseapp.com",
  projectId:         "ca-tracker-xxxxx",
  storageBucket:     "ca-tracker-xxxxx.firebasestorage.app",
  messagingSenderId: "123456789012",
  appId:             "1:123456789012:web:abc123def456"
};
```

Then commit and push:

```
git add tracker/firebase-config.js
git commit -m "Connect CA Tracker to Firebase"
git push
```

**These values are not secrets.** Every Firebase web app ships them in plain view —
they only name the project. The security comes from the rules you published in step 4.

## 6. Authorise your domain

Firebase only sends password-reset and verification links to domains it knows.

1. **Authentication → Settings → Authorized domains**.
2. `localhost` is already there. Click **Add domain** and add:
   - `munibahmed.com`
   - `munibmirza.github.io`  *(GitHub Pages' own address — useful as a fallback)*

## 7. Check it works

Open **https://munibahmed.com/tracker/** in a private window.

- The sign-in screen should appear.
- Create an account with an email address. Set up a paper, log an entry.
- Sign out, sign back in — your entry should still be there.
- In the Firebase console, **Firestore Database → Data** should now show a
  `trackers` collection with one document.

---

## How the password protection works

You do not have to configure any of this — it is already in the page. This is just
so you know what your users will meet, and what to tell them when they ask.

**There is no way in without an account.** The tracker is not rendered at all until
Firebase reports a signed-in user. Nobody can scroll past the sign-in screen, close
it, or reach the app by typing a different address — there is no second page to
reach. If Firebase is unreachable or misconfigured, the screen locks itself rather
than falling open.

**Sign-up asks for a name, CRN, mobile number, email and a password typed twice.**
CRN and mobile are kept with that student's own data — you can see both in
*Firestore → Data*, on their document, and the student can correct a typo in
Settings. Validation is deliberately loose (CRN: 4–20 characters containing a
digit; mobile: 10–15 digits, Pakistani formats recognised), because a format
guess that is too strict locks real people out.

**One email, one account; one CRN, one account.** Firebase rejects a second account
on an email address that already has one. The CRN is checked against the `crns`
collection, where each document is one CRN holding nothing but the user id that
owns it — so sign-up can ask "is this taken?" without any student being able to
read, list or alter anybody's entry. Comparison ignores case, spaces and dashes,
so `1234-567` and `1234 567` are the same number. If the CRN turns out to be taken,
the half-made Firebase account is deleted again rather than left behind.

Accounts created before this existed are added to the register quietly the next
time they sign in.

**No paper is chosen for anybody.** A new account starts with an empty attempt and
picks its own papers in setup. CFAP-01 and CFAP-06 used to be pre-filled, which put
two papers on the dashboard of students who were not sitting them.

Four password rules have to go green before the button will work, and they are
checked again on submit:

- at least 8 characters
- at least one letter and one number
- not their own name, not their email address, and not a common password
- both entries match

A strength bar moves as they type. It is a hint only — the four rules are what
actually decide. There is also a **show/hide** control, because forcing people to
type a long password blind is how they end up picking a short one.

**Firebase stores only a salted hash** — neither you nor I can read anyone's
password, which also means you can never recover one for them; they use **Forgot?**
on the sign-in screen.

**"Keep me signed in on this device"** is ticked by default. Unticked, the session
is dropped when the browser closes — the right choice on a shared or library
computer, and the screen says so when they untick it.

**New accounts get a verification email**, and a banner inside the app asks them to
confirm, with a **Resend** link. The tracker still works unconfirmed — locking a
student out of their own notes over an unread email would be cruel — but a
confirmed address is what makes password reset possible later.

**Each account's data is sealed off by the Firestore rules** from step 4. A signed-in
person can read and write one document, the one named after their own user id. Two
students sharing a laptop cannot see each other's work, and neither can you.

**Signing out wipes the local copy.** Everything is cleared out of that browser, so
the next person on a shared or library machine starts at the sign-in screen with
nothing of the previous student's left behind. If a change has not reached the
account yet, it warns before letting them go.

### The one switch you may want

Near the top of `tracker/index.html`, just above where the config file is loaded:

```js
window.CA_ALLOW_GUEST = false;
```

Leave it as it is. Setting it to `true` adds a *"try it without an account"* button:
that visitor's data stays in their own browser and is never uploaded, and if they
later create an account it is carried up with them. It is useful only if you ever
want strangers to try the tracker before committing to a sign-up — and it does mean
the tracker is no longer behind a password.

---

## Day-to-day notes

**Cost.** The free Spark plan allows 50,000 document reads and 20,000 writes a day.
This app writes once per change (batched to roughly one write per 1.2 seconds of
activity) and reads once per sign-in. A few hundred active students will not get
close to the limit. There is no card on file, so it cannot bill you by surprise —
it simply stops until the next day.

**If someone emails you "it won't let me sign in":** check *Authentication → Users*
in the console. If their account is there, it is a password problem — tell them to
use **Forgot?** on the sign-in screen. If it is not there, they never completed sign-up.

**Updating the tracker.** A returning visitor gets the new version straight away:
the service worker fetches past the browser's own cache, which matters because
GitHub Pages sends `max-age=600` on every file and does not let you change it. The
one gap left is a visitor's very first load after a deploy if they have no service
worker yet — they can see up to a ten-minute-old copy of the page. Hosting that lets
you set headers would close it; for a study tracker it is not worth moving for.

In detail:
the service worker asks the network first and only falls back to its cached copy if
the connection is slow or absent, so an old page can never serve in place of a fixed
one. Bumping `VERSION` in `tracker/service-worker.js` additionally throws away every
cached library, which is worth doing if you ever change which CDN files the page
loads.

**Your own data.** The Desktop copy at `InterAudit-P1\ca-final-tracker.html` is
unchanged and still works offline. To move its data into your online account:
Settings → **Backup** on the Desktop copy, then sign in online and use
Settings → **Restore** with that file.

**Deleting a user.** *Authentication → Users* → delete the account. That removes their
sign-in but not their Firestore document; delete that from *Firestore → Data* too.
Their CRN stays claimed in `crns` — the rules do not allow anyone, including the app,
to release one. To free a CRN so it can be registered again, delete that document
yourself from *Firestore → Data → crns*.

**"How to Use".** There is a guide inside the tracker, second in the sidebar: seven
steps in the order a student should actually do them, plus four things people get
wrong. A student who has logged nothing sees a banner on the dashboard pointing at
it, and the banner disappears for good once they log their first entry.
