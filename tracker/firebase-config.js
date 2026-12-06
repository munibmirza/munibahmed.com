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
  apiKey:            "AIzaSyDg2svmP0DN2C9elTO8GBLIu_shQHCy_9M",
  authDomain:        "ca-tracker-11dd3.firebaseapp.com",
  projectId:         "ca-tracker-11dd3",
  storageBucket:     "ca-tracker-11dd3.firebasestorage.app",
  messagingSenderId: "168790643608",
  appId:             "1:168790643608:web:5ed6f78c3391c0a0ddd1ed"
};

/* measurementId is left out on purpose: the tracker does not load Google
   Analytics, so there is no analytics cookie and no consent banner to add. */

/* Nothing else belongs in this file. The guest-access switch used to live
   here and has moved into index.html, beside the sign-in code that reads
   it: this file is cached separately by the browser, so a stale copy of it
   could once have re-opened the tracker for ten minutes after a deploy. */
