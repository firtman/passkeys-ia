# Prompt Cards: Advanced Passkey UX

Use these after the base passkey flow works.

## Conditional UI

```text
Implement Conditional UI/passkey autofill for this app.

Before editing, inspect the login field, authentication options endpoint, and passkey login verification endpoint. Then make the smallest change that:
- Adds autocomplete="username webauthn".
- Starts conditional mediation only when supported.
- Omits allowCredentials for username-less lookup.
- Keeps password login and explicit passkey login available.
- Handles cancellation as a normal fallback.

After editing, explain how to test it and what should appear in db.json.
```

## Signal API

```text
Add best-effort WebAuthn Signal API calls.

Rules:
- Feature-detect every signal method.
- Signal accepted credential IDs only for the authenticated user.
- Signal unknown credentials only after the server rejects a passkey assertion because the credential ID is not registered.
- Signal updated user details only after the server has saved the profile change.
- Never let a failed signal call break login or account update.

Return a short security explanation of why these signals are not trusted authentication input.
```

## Immediate UI Mode

```text
Add an experimental Immediate UI passkey exercise.

Rules:
- Feature-detect getClientCapabilities() and capabilities.immediateGet.
- If unsupported, route to the normal login page.
- If supported, request a server challenge and call navigator.credentials.get() with uiMode: "immediate".
- Handle NotAllowedError by falling back to the normal login page.
- Keep this feature isolated and clearly labeled as experimental.
```

## Conditional Upgrade/Create

```text
Add Conditional Create as a passkey upgrade after password login.

Rules:
- Run only after a successful password login.
- Feature-detect getClientCapabilities() and capabilities.conditionalCreate.
- Abort any pending conditional get before creating.
- Fetch registration options for the authenticated session user.
- Call navigator.credentials.create({ publicKey: options, mediation: "conditional" }).
- Verify the registration response on the server.
- Ignore InvalidStateError, NotAllowedError, and AbortError as normal outcomes.
- Preserve explicit passkey registration in the account page.
```
