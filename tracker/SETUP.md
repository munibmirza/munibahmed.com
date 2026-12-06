# CA Tracker — turning on accounts

The tracker is already built and deployed. Right now it runs in **offline mode**:
anyone can use it, but their data stays in their own browser and there is no sign-in.

To switch on accounts and cloud saving you need a Firebase project of your own.
It is free, takes about ten minutes, and you only do it once.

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

## 3. Switch on the two sign-in methods

1. Left sidebar → **Build → Authentication** → **Get started**.
2. **Sign-in method** tab → **Email/Password** → enable the top toggle → **Save**.
   (Leave "Email link / passwordless" off.)
3. **Add new provider** → **Google** → enable it.
   - *Project public-facing name*: `CA Tracker`
   - *Project support email*: pick your own address from the dropdown.
   - **Save**.

## 4. Create the database and lock it down

1. Left sidebar → **Build → Firestore Database** → **Create database**.
2. Choose a location near your users — for Pakistan, `asia-south1` (Mumbai) is the closest. **This cannot be changed later.**
3. Start in **production mode** (NOT test mode — test mode lets anyone read everyone's data).
4. Once created, open the **Rules** tab.
5. Delete what is there, paste in the entire contents of **`firestore.rules`** from this folder, and click **Publish**.

> This step is the one that actually protects your users. The rules say: each signed-in
> person can read and write one document — their own — and nothing else.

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

Google sign-in refuses to run on a domain Firebase has not been told about.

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

## Day-to-day notes

**Cost.** The free Spark plan allows 50,000 document reads and 20,000 writes a day.
This app writes once per change (batched to roughly one write per 1.2 seconds of
activity) and reads once per sign-in. A few hundred active students will not get
close to the limit. There is no card on file, so it cannot bill you by surprise —
it simply stops until the next day.

**If someone emails you "it won't let me sign in":** check *Authentication → Users*
in the console. If their account is there, it is a password problem — tell them to
use **Forgot?** on the sign-in screen. If it is not there, they never completed sign-up.

**Updating the tracker.** The service worker caches the page, so a returning visitor
sees the previous version once and gets the new one on their next visit. To force
everyone onto a new version immediately, bump `VERSION` in `tracker/service-worker.js`.

**Your own data.** The Desktop copy at `InterAudit-P1\ca-final-tracker.html` is
unchanged and still works offline. To move its data into your online account:
Settings → **Backup** on the Desktop copy, then sign in online and use
Settings → **Restore** with that file.

**Deleting a user.** *Authentication → Users* → delete the account. That removes their
sign-in but not their Firestore document; delete that from *Firestore → Data* too.
