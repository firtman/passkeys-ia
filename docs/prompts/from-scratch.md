# Prompt Cards: Create a Project from Scratch

## Prompt 1 - Scaffold the App

```text
Create a minimal Express app for a passkeys workshop.

Requirements:
- Use Node.js ESM.
- Use Express and express-session.
- Use lowdb with a readable db.json file.
- Build a light UI: white background, strong black text, restrained green accent, no decorative gradients.
- Implement register, login, logout, and session restore using only passkeys, it should accept more than one passkey per account. We identify accounts by email address.
- Keep it intentionally simple for teaching. Do not add a real database, OAuth, TypeScript, React, or a build step.
- Include npm scripts: dev, start, check.
Do not write code yet. Give me:
- The server endpoints you will add.
- The browser functions you will add.
- Where the challenge will be stored.
- How passkey registration will be bound to the logged-in user.
- What will be visible in db.json after registration and after login.
- The risks that remain because this is a workshop demo.


```


## Prompt 2 - Implement Passkeys

```text
Implement passkeys using @simplewebauthn/server and @simplewebauthn/browser.

Constraints:
- Register passkeys only for the user in the server session.
- Store pending challenges server-side in db.json under a challenges object.
- Store passkeys as readable JSON: id, publicKey as number array, counter, transports, deviceType, backedUp, createdAt, lastUsedAt.
- Use rpID localhost and origin http://localhost:5050 for local workshop use.
- Add explicit "Register a passkey" and "Use passkey" actions.
- Add conditional UI only after checking support.
- Run syntax checks when done.
```

## Prompt 3 - Human Verification

```text
Review your own passkey implementation as a security reviewer.

Find concrete issues only. For each issue, include:
- File and function.
- Why it matters.
- Whether it is exploitable in this workshop app.
- The smallest fix.

Pay special attention to identity binding, challenge replay, RP ID/origin, session use, and trusting request body user data.
```
