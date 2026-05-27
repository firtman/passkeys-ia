# Final Passkeys JSON Sample

Final workshop sample with email/password plus passkeys using SimpleWebAuthn.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:5050`.

## Security Warning

`db.json` intentionally stores users, pending challenges, passkey credential IDs, counters, transports, and public keys in a readable JSON file for workshop inspection.

This is not production storage. Use a real database and a proper challenge/session store in production.
