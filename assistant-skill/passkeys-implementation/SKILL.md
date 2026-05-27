---
name: passkeys-implementation
description: Use when adding, reviewing, or adapting passkey/WebAuthn authentication in an app, especially when upgrading an existing email/password flow or teaching passkeys with SimpleWebAuthn.
---

# Passkeys Implementation

Use this skill to implement passkeys without breaking the existing authentication model.

## First Pass: Inventory Before Editing

Before writing code, identify:

- The current registration, login, logout, and session restore endpoints.
- Where the authenticated server-side user is stored.
- The database model for users and credentials.
- The target RP ID and expected origin.
- Whether this is a workshop/demo implementation or production implementation.

If you cannot identify the server-side authenticated user, stop and ask for clarification. Do not implement passkey registration against an email from the request body.

## Required Security Rules

- Passkey registration must use the authenticated server session user.
- Do not trust `req.body.user`, `req.body.email`, client state, or local storage for registration identity.
- Generate challenges on the server.
- Store challenges server-side and verify them during response verification.
- Consume challenges after successful verification.
- Set `expectedOrigin` and `expectedRPID` explicitly.
- Keep password login working unless the user explicitly asks to remove it.
- Store enough credential data to verify future authentications: `id`, `publicKey`, `counter`, `transports`.
- Also store `credentialDeviceType` and `credentialBackedUp` when the library returns them.

## Implementation Shape

Add four server endpoints:

- registration options
- registration verification
- authentication options
- authentication verification

Add browser code for:

- account-page passkey registration
- explicit passkey login button
- optional conditional UI/autofill login
- optional conditional create after password login
- optional best-effort signal calls after credential state changes

For conditional UI:

- Add `autocomplete="username webauthn"` to the username/email field.
- Check support before starting conditional mediation.
- Treat autofill as opportunistic; password login must still work.

For Conditional Create / Upgrade:

- Run it only after successful password login.
- Feature-detect `PublicKeyCredential.getClientCapabilities()` and `conditionalCreate`.
- Abort any pending conditional `get()` before conditional `create()`.
- Bind registration to the authenticated session user.
- Ignore normal fallback errors such as `InvalidStateError`, `NotAllowedError`, and `AbortError`.

For Signal API:

- Feature-detect signal methods before calling them.
- Signal only credential IDs for the authenticated user.
- Never use signal results as authentication input.
- Treat signals as best-effort browser/authenticator synchronization.

For Immediate UI mode:

- Treat it as experimental/proposed unless the target browsers are confirmed to support it.
- Feature-detect `getClientCapabilities()` and `immediateGet`.
- Use `uiMode: 'immediate'` only behind that check.
- Fall back to the normal login page on `NotAllowedError` or lack of support.

## SimpleWebAuthn Notes

For Node/Express apps, prefer `@simplewebauthn/server` and `@simplewebauthn/browser`.

For passkeys, registration should request discoverable credentials:

```js
authenticatorSelection: {
  residentKey: 'required',
  userVerification: 'preferred',
}
```

For local demos, `rpID: 'localhost'` and `expectedOrigin: 'http://localhost:5050'` are acceptable. For production, require HTTPS and the real domain.

## Workshop JSON Variant

If the user explicitly wants a simple JSON database for teaching:

- Store challenges in a top-level `challenges` object keyed by session ID.
- Store public keys as arrays of numbers so the JSON file is readable.
- Convert the public key back to `Uint8Array` before verification.
- Add comments or docs stating that this storage is insecure and only for workshop inspection.

## Production Variant

If the user wants production readiness:

- Use a real database table for passkeys.
- Use a persistent session store or short-lived challenge store such as Redis.
- Add CSRF protection for session-authenticated endpoints.
- Add rate limits to login and challenge endpoints.
- Add passkey naming, deletion, recovery, and account-lockout handling.
- Add tests for registration identity binding and challenge replay.

## Review Checklist

After implementation, review findings first:

- Can a user register a passkey for another email?
- Can a challenge be reused?
- Does username-less login search only by credential ID after verifying the challenge?
- Does the public key load back into the verifier correctly?
- Do RP ID and origin match the app URL?
- Does password login still work?
- Does Conditional Create fail harmlessly when unavailable?
- Are Signal API calls best-effort and scoped to the current user?
- Is Immediate UI mode isolated behind feature detection and fallback?

Run the app and at least a syntax check before claiming completion.
