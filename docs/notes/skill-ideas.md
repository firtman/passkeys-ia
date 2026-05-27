# Ideas for the Passkeys Coding-Assistant Skill

## Skill Goal

The skill should make a coding assistant implement passkeys without teaching the wrong security model.

## What the Skill Should Force

- Start with an auth-flow inventory before editing.
- Identify where server session identity is stored.
- Require registration to use the authenticated server-side user.
- Require server-side challenge storage.
- Require RP ID and origin to be explicit.
- Require a credential table/model shape before code changes.
- Require a post-implementation security review.

## Useful Variants

- `workshop-json`: accepts insecure JSON storage for teaching.
- `advanced-ux`: adds Conditional UI, Signal API, Conditional Create, and experimental Immediate UI with strict feature detection.
- `production`: requires database migrations, persistent sessions, CSRF, rate limits, HTTPS, and recovery UX.
- `framework-adapter`: asks the assistant to map the flow to Next.js, Express, Rails, Laravel, Django, or another stack before coding.

## Anti-Patterns to Catch

- Registration endpoint accepts `email` and adds a passkey to that user without checking the session.
- Challenge stored only in browser state.
- `expectedOrigin` accepts arbitrary request origin.
- Conditional UI starts without checking support.
- Public key stored in a format that cannot be loaded back into WebAuthn verification.
- Password login gets deleted during the upgrade.
- Conditional Create runs before a successful password login.
- Signal API calls leak credential IDs for other users.
- Immediate UI mode is implemented without feature detection or fallback.
