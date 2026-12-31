# AI Study Companion

Save a note, generate a deck from its contents and review the cards. The workspace also includes a quiz builder, study timer and progress view. The screenshot shows the public sign-in screen.

[Live demo](https://semester-3-end-term-project.vercel.app/) · [Local setup](#local-setup) · [Tests](#tests)

React · JavaScript · Gemini · Firebase Auth · Firestore

![AI Study Companion sign-in screen and study tools](docs/study.png)

## Architecture

```mermaid
flowchart LR
  A[React workspace] --> B[Firebase Authentication]
  A --> C[Authenticated API]
  C --> G[Gemini]
  G --> D[Parsed cards and questions]
  D --> A
  A --> E[Collection hooks]
  E --> F[(Cloud Firestore)]
```

## Key decisions

- **From prose to cards.** The [Gemini service](server/generation.js) requests structured output and parses JSON. [Flashcards](src/pages/Flashcards.jsx) saves each generated card individually. A failed write can leave a partial deck.
- **User data.** [Collection hooks](src/hooks/useFirestore.js) pass the signed-in user ID to [Firestore queries](src/services/firestoreService.js). Enforce ownership separately in Firestore rules.
- **Privacy.** Text selected for generation is sent to Gemini. Use non-sensitive sample notes.

## Local setup

Use Node.js 22.12+ and your own Firebase test project.

1. Enable email/password authentication and create a Firestore database. Register a web app and replace the client configuration in `src/firebase.js` locally.
2. Restrict database access to each signed-in user's own records. Create the composite indexes requested by Firestore for queries combining user ID and sort order.
3. Review and publish [the ownership rules](firestore.rules) in your Firebase test project. Committing this file does not publish rules.
4. For AI features, configure the server environment with `FIREBASE_PROJECT_ID` matching the client project, `GEMINI_MODEL` set to an available model and a new server-only `GEMINI_API_KEY`. Never use a Vite public variable for this key. Revoke any previously exposed key.
5. Deploy the frontend and [API function](api/study.js) together on Vercel or use `vercel dev` locally. The function verifies a Firebase ID token before sending content to Gemini. Set provider quotas before opening registration.

~~~sh
npm install
npm run dev
~~~

Vite alone serves only the frontend. Open the URL printed by Vite. Use a test account and your own Firebase project.

## Tests

Run `node --test tests/study.test.js` for API access and configuration checks. Run `npm run lint` and `npm run build` separately. For a manual check, register a test account, save a note, create a flashcard by hand and reload. Confirm both persist. Sign in as a second test user and check that the first user's records are absent.
