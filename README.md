# Implementing Passkeys - short workshop with AI coding assistants
# Workshop by Maximiliano Firtman @firt (X) - firt.dev - hi@firt.dev

Run `npm install` in this project to get all dependencies. 
Then, you can follow along the workshop with instructions delivered by the trainer.

## Folders

- `classic-form-starter/`: a small Express app with classic email/password auth and a readable `db.json`.
- `final-passkeys-json/`: the same app upgraded with passkeys using SimpleWebAuthn and the same readable JSON database style.
- `docs/prompts/`: prompt cards for coding assistants.
- `docs/exercises/`: optional labs for Conditional UI, Signal API, Immediate UI mode, and Conditional Upgrade/Create.
- `assistant-skill/`: a reusable passkeys implementation skill for agentic coding tools.

## Run the Starter

```bash
cd classic-form-starter
npm install
npm run dev
```

Open `http://localhost:5050`.

## Run the Final Sample

```bash
cd final-passkeys-json
npm install
npm run dev
```

Open `http://localhost:5050`.

The final sample intentionally stores users, passkeys, and pending challenges in `final-passkeys-json/db.json`. This is insecure by design for teaching: participants can keep the file open and see what changes during registration and login.

## Security Warning

This repository is for workshop learning only. The `db.json` files are intentionally simple and insecure so students can inspect users, challenges, credential IDs, counters, transports, and public keys while the app runs.

Do not use this JSON storage pattern in production. A real app needs a real database, persistent session/challenge storage, HTTPS, CSRF/rate limiting, recovery flows, passkey deletion, and careful operational monitoring.

## Workshop Intention

The workshop should not be a copy-paste exercise. Participants use coding assistants to inspect a classic auth app, ask for a plan, generate passkey endpoints and browser code, review the output for security mistakes, and compare with the final sample.

The core teaching point is that AI can write code quickly, but the developer must still verify identity binding, challenge storage, origin/RP configuration, and recovery UX.

## Advanced Exercises

After the base flow works, use [advanced-passkey-ux.md](/Users/firt/Dev/codemia-passkeys/passkeys-workshop-ai/docs/exercises/advanced-passkey-ux.md) to add:

- Conditional UI / passkey autofill.
- Signal API as best-effort credential-state synchronization.
- Immediate UI mode as an experimental feature-detected exercise.
- Conditional Upgrade/Create after successful password login.
