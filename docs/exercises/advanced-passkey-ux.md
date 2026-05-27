# Advanced Passkey UX Exercises

These exercises are optional add-ons after the base passkey registration and login flow works. They are designed for coding assistants: students prompt the assistant, inspect the diff, and verify whether the generated code respects browser support and the security model.

## Exercise 1 - Conditional UI

Goal: show passkeys in the browser autofill UI next to saved passwords.

When to use it: the app has a normal username/email field and still supports password login.

Prompt:

```text
Add Conditional UI for passkey login.

Requirements:
- Add autocomplete="username webauthn" to the login email field.
- Fetch authentication options without allowCredentials for username-less passkey lookup.
- Check support before calling conditional mediation.
- Start navigator.credentials.get() or SimpleWebAuthn startAuthentication() with conditional/autofill mode.
- Keep the explicit password login and explicit passkey button working.
- Treat NotAllowedError and AbortError as normal fallback states, not fatal errors.
```

Expected verification:

- The login field still works for passwords.
- When a discoverable passkey exists, focusing the email field can surface a passkey option.
- `db.json` shows an authentication challenge before verification and removes it after success.

Security review:

- Conditional UI requires discoverable credentials.
- The server must verify the returned credential ID against stored passkeys after checking the challenge.
- Do not remove the explicit passkey button; external security keys and unsupported browsers still need a path.

## Exercise 2 - Signal API

Goal: let the app tell the browser/authenticator when server-side credential state changes.

When to use it: after login, account deletion, passkey deletion, or username/display-name changes.

Prompt:

```text
Add a best-effort Signal API layer for passkeys.

Requirements:
- Create a browser helper called signalPasskeyState().
- Feature-detect PublicKeyCredential signal methods before calling them.
- After login, signal the list of credential IDs accepted for this user.
- After a failed passkey assertion because the credential ID is unknown, signal that the credential is unknown if the browser supports it.
- After account profile changes, signal current user details if supported.
- Never make login or account update depend on signal calls succeeding.
```

Expected verification:

- Unsupported browsers silently skip the signal calls.
- Supported browsers receive signal calls only after the server has already made an authorization decision.
- No server trust decision depends on a signal API result.

Security review:

- Signal API is synchronization metadata, not authentication.
- Do not expose other users' credential IDs.
- Only signal accepted credentials for the authenticated user.

## Exercise 3 - Immediate UI Mode

Goal: explore the proposed `uiMode: "immediate"` flow for sign-in moments that are not traditional login forms.

Status: experimental/proposed. Treat this as a feature-detection and fallback exercise, not a required production feature.

Scenario: add a "Continue" or "Checkout" button. If immediate mode is supported and an immediately available credential exists, the browser can offer sign-in. Otherwise, the app falls back to the standard login page.

Prompt:

```text
Add an experimental Immediate UI exercise.

Requirements:
- Add a "Continue with your account" button on the home page.
- Feature-detect PublicKeyCredential.getClientCapabilities().
- Only attempt the flow if capabilities.immediateGet is true.
- Use navigator.credentials.get() with uiMode: "immediate" and a server challenge.
- If it throws NotAllowedError, route to the normal /login page.
- If immediateGet is not available, do not call the experimental API and route to /login.
- Keep this code isolated and clearly labeled as experimental.
```

Expected verification:

- Browsers without `immediateGet` go straight to the normal login page.
- The app does not show broken errors when the API is unavailable.
- The standard Conditional UI and explicit passkey flows still work.

Security review:

- Do not infer a specific user from the presence or absence of immediate credentials.
- Treat this as UX optimization only.
- Always keep another authentication path available.

## Exercise 4 - Conditional Upgrade/Create

Goal: after a successful password login, ask the user's credential manager to create a passkey automatically when the platform allows it.

When to use it: immediately after a password login, especially when a saved password was just used.

Prompt:

```text
Add Conditional Create as an optional passkey upgrade after password login.

Requirements:
- After successful password login, call a new maybeUpgradeToPasskey() helper.
- Feature-detect PublicKeyCredential.getClientCapabilities() and check capabilities.conditionalCreate.
- Fetch registration options for the authenticated session user.
- Call navigator.credentials.create({ publicKey: options, mediation: "conditional" }).
- Verify the registration response on the server if a credential is returned.
- Ignore InvalidStateError, NotAllowedError, and AbortError as normal fallback states.
- Abort any pending Conditional UI get() call before trying Conditional Create.
- On the server, allow this registration verification to ignore user presence/user verification flags if required by the platform behavior.
```

Expected verification:

- Password login still succeeds even when Conditional Create does nothing.
- If the platform creates a passkey, `db.json` gains a passkey under the logged-in user.
- Repeating the flow does not create duplicates because `excludeCredentials` is sent.

Security review:

- Registration is still bound to the session user.
- Conditional Create is not a replacement for explicit passkey management UI.
- The server must not register a credential for an email supplied by the browser.

## Suggested 3-Hour Placement

- Core workshop: implement base passkeys plus Conditional UI.
- Fast group: add Conditional Create.
- Discussion/demo: Signal API.
- Experimental discussion: Immediate UI mode.

The advanced exercises are intentionally independent, so an instructor can choose one or two depending on time and browser support in the room.
