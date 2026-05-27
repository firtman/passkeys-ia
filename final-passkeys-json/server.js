import express from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { fileURLToPath } from 'url';
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

const rpName = 'Codemia Passkeys Workshop';
const rpID = process.env.RP_ID || 'localhost';
const protocol = process.env.PROTOCOL || 'http';
const port = Number(process.env.PORT || 5050);
const host = process.env.HOST || '127.0.0.1';
const expectedOrigin = process.env.ORIGIN || `${protocol}://${rpID}:${port}`;

const adapter = new JSONFile(`${__dirname}/db.json`);
const db = new Low(adapter);
await db.read();
db.data ||= { users: [], challenges: {} };
db.data.users ||= [];
db.data.challenges ||= {};
await db.write();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
  secret: process.env.SESSION_SECRET || 'workshop-only-change-me',
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
  },
}));

function publicUser(user) {
  return { name: user.name, email: user.email, hasPasskeys: Boolean(user.passkeys?.length) };
}

function findUser(email) {
  if (!email) return undefined;
  return db.data.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

function currentUser(req) {
  return findUser(req.session.userEmail);
}

function requireLoggedIn(req, res) {
  const user = currentUser(req);
  if (!user) {
    res.status(401).send({ ok: false, message: 'Log in first.' });
    return undefined;
  }
  return user;
}

function rememberChallenge(req, type, challenge, email = null) {
  db.data.challenges[req.session.id] = {
    type,
    challenge,
    email,
    createdAt: new Date().toISOString(),
  };
}

function getChallenge(req, type) {
  const record = db.data.challenges[req.session.id];
  if (!record || record.type !== type) return undefined;
  return record;
}

function storedCredentialToWebAuthn(passkey) {
  return {
    id: passkey.id,
    publicKey: Uint8Array.from(passkey.publicKey),
    counter: passkey.counter,
    transports: passkey.transports,
  };
}

app.get('/auth/me', (req, res) => {
  const user = currentUser(req);
  res.send({ ok: true, user: user ? publicUser(user) : null });
});

app.get('/vendor/simplewebauthn-browser.js', (req, res) => {
  res.sendFile(`${__dirname}node_modules/@simplewebauthn/browser/dist/bundle/index.umd.min.js`);
});

app.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).send({ ok: false, message: 'Name, email, and password are required.' });
  }
  if (findUser(email)) {
    return res.status(409).send({ ok: false, message: 'User already exists.' });
  }

  const user = {
    name,
    email,
    password: bcrypt.hashSync(password, 10),
    passkeys: [],
  };
  db.data.users.push(user);
  req.session.userEmail = user.email;
  await db.write();
  res.send({ ok: true, user: publicUser(user) });
});

app.post('/auth/login', async (req, res) => {
  const user = findUser(req.body.email);
  if (!user || !bcrypt.compareSync(req.body.password || '', user.password)) {
    return res.status(401).send({ ok: false, message: 'Your login credentials are invalid.' });
  }
  req.session.userEmail = user.email;
  await db.write();
  res.send({ ok: true, user: publicUser(user) });
});

app.post('/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.send({ ok: true });
  });
});

app.post('/auth/auth-options', (req, res) => {
  const user = findUser(req.body.email);
  res.send({
    password: true,
    passkey: Boolean(user?.passkeys?.length),
  });
});

app.post('/auth/passkey/registration-options', async (req, res) => {
  const user = requireLoggedIn(req, res);
  if (!user) return;

  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: user.email,
    userDisplayName: user.name,
    attestationType: 'none',
    excludeCredentials: (user.passkeys || []).map((passkey) => ({
      id: passkey.id,
      transports: passkey.transports,
    })),
    authenticatorSelection: {
      residentKey: 'required',
      userVerification: 'preferred',
    },
  });

  rememberChallenge(req, 'registration', options.challenge, user.email);
  await db.write();
  res.send(options);
});

app.post('/auth/passkey/registration-verification', async (req, res) => {
  const user = requireLoggedIn(req, res);
  if (!user) return;

  const challenge = getChallenge(req, 'registration');
  if (!challenge || challenge.email !== user.email) {
    return res.status(400).send({ ok: false, message: 'Registration challenge is missing or expired.' });
  }

  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge: challenge.challenge,
      expectedOrigin,
      expectedRPID: rpID,
      requireUserVerification: false,
    });
  } catch (error) {
    return res.status(400).send({ ok: false, message: error.message });
  }

  const { verified, registrationInfo } = verification;
  if (!verified || !registrationInfo) {
    return res.status(400).send({ ok: false, message: 'Passkey registration was not verified.' });
  }

  const { credential, credentialDeviceType, credentialBackedUp } = registrationInfo;
  user.passkeys ||= [];
  if (!user.passkeys.some((passkey) => passkey.id === credential.id)) {
    user.passkeys.push({
      id: credential.id,
      publicKey: Array.from(credential.publicKey),
      counter: credential.counter,
      transports: credential.transports || req.body.response?.transports || [],
      deviceType: credentialDeviceType,
      backedUp: credentialBackedUp,
      createdAt: new Date().toISOString(),
    });
  }
  delete db.data.challenges[req.session.id];
  await db.write();
  res.send({ ok: true, user: publicUser(user) });
});

app.post('/auth/passkey/login-options', async (req, res) => {
  const user = findUser(req.body.email);
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: 'preferred',
    allowCredentials: user?.passkeys?.length
      ? user.passkeys.map((passkey) => ({
        id: passkey.id,
        transports: passkey.transports,
      }))
      : undefined,
  });

  rememberChallenge(req, 'authentication', options.challenge, user?.email || null);
  await db.write();
  res.send(options);
});

app.post('/auth/passkey/login-verification', async (req, res) => {
  const challenge = getChallenge(req, 'authentication');
  if (!challenge) {
    return res.status(400).send({ ok: false, message: 'Authentication challenge is missing or expired.' });
  }

  const candidateUsers = challenge.email ? [findUser(challenge.email)].filter(Boolean) : db.data.users;
  let user;
  let passkey;
  for (const candidate of candidateUsers) {
    const found = candidate.passkeys?.find((stored) => stored.id === req.body.id);
    if (found) {
      user = candidate;
      passkey = found;
      break;
    }
  }

  if (!user || !passkey) {
    return res.status(400).send({ ok: false, message: 'Passkey is not registered with this site.' });
  }

  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response: req.body,
      expectedChallenge: challenge.challenge,
      expectedOrigin,
      expectedRPID: rpID,
      credential: storedCredentialToWebAuthn(passkey),
      requireUserVerification: false,
    });
  } catch (error) {
    return res.status(400).send({ ok: false, message: error.message });
  }

  if (!verification.verified) {
    return res.status(401).send({ ok: false, message: 'Passkey verification failed.' });
  }

  passkey.counter = verification.authenticationInfo.newCounter;
  passkey.lastUsedAt = new Date().toISOString();
  req.session.userEmail = user.email;
  delete db.data.challenges[req.session.id];
  await db.write();
  res.send({ ok: true, user: publicUser(user) });
});

app.get('*', (req, res) => {
  res.sendFile(`${__dirname}public/index.html`);
});

app.listen(port, host, () => {
  console.log(`Codemia passkeys workshop app listening on ${expectedOrigin}`);
});
