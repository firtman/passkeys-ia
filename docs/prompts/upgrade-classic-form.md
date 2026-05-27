# Prompt Cards: Upgrade a Classic Form with Passkeys

Use these prompts inside `classic-form-starter/`.

## Prompt 1 - Inspect Before Editing

```text
Inspect this Express app. It has classic email/password auth and a JSON database.

Do not edit files yet. Explain:
- Current register/login/logout flow.
- Where session identity is set.
- What data is stored in db.json.
- The minimal set of files needed to add passkeys.
- Any security-sensitive assumptions I must approve before implementation.
```

## Prompt 2 - Add Server Support

```text
Add server-side passkey support with @simplewebauthn/server.

Requirements:
- Add passkey registration options and verification endpoints.
- Add passkey login options and verification endpoints.
- Registration must use the authenticated session user only.
- Authentication can start with an email or without an email for conditional UI.
- Store challenges in db.json so workshop participants can inspect them.
- Store publicKey as a number array so JSON stays readable.
- Delete each challenge after successful verification.
- Keep all classic auth endpoints working.
```

## Prompt 3 - Add Browser Support

```text
Add browser-side passkey support.

Requirements:
- Add @simplewebauthn/browser to the page.
- Add an account action to register a passkey.
- Add a login action to use a passkey.
- Add autocomplete="username webauthn" to the email input.
- Start conditional UI only if the browser supports it.
- Keep password login and registration working.
```

## Prompt 4 - Compare and Explain

```text
Compare the updated app with the original classic auth flow.

Give me a concise explanation for students:
- What changed on the server.
- What changed in the browser.
- What db.json shows during the ceremony.
- What would need to change for production.
```

## Prompt 5 - Advanced UX Exercises

```text
Extend this passkeys implementation with the advanced UX exercises from docs/exercises/advanced-passkey-ux.md.

Do them in this order:
1. Conditional UI.
2. Conditional Upgrade/Create.
3. Signal API.
4. Immediate UI mode as experimental only.

For each exercise:
- Explain browser support and fallback before editing.
- Keep password login and explicit passkey login available.
- Run syntax checks after editing.
- Summarize exactly what students should inspect in db.json.
```
