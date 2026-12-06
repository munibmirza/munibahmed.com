/* ───────────────────────────────────────────────────────────────
   CA Tracker — your Firebase project

   Paste the six values from your own Firebase project below.
   SETUP.md in this folder has the click-by-click steps.

   These values are NOT secret. Every Firebase web app ships them in
   plain sight; they only identify the project. What actually protects
   your users' data is the Firestore security rule in firestore.rules,
   which lets each signed-in person read and write their own document
   and nothing else. Publish this file without worry — but do paste
   those rules in, because the default ones are wide open.
   ─────────────────────────────────────────────────────────────── */

window.CA_FIREBASE = {
  apiKey:            "PASTE_API_KEY",
  authDomain:        "PASTE_PROJECT_ID.firebaseapp.com",
  projectId:         "PASTE_PROJECT_ID",
  storageBucket:     "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId:             "PASTE_APP_ID"
};

/* Nothing else belongs in this file. The guest-access switch used to live
   here and has moved into index.html, beside the sign-in code that reads
   it: this file is cached separately by the browser, so a stale copy of it
   could once have re-opened the tracker for ten minutes after a deploy. */
