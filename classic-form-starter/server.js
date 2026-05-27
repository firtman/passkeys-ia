import express from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 5050);
const host = process.env.HOST || '127.0.0.1';

const adapter = new JSONFile(`${__dirname}/db.json`);
const db = new Low(adapter);
await db.read();
db.data ||= { users: [] };
db.data.users ||= [];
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

function findUser(email) {
  if (!email) return undefined;
  return db.data.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

function publicUser(user) {
  return { name: user.name, email: user.email };
}

app.get('/auth/me', (req, res) => {
  const user = findUser(req.session.userEmail);
  res.send({ ok: true, user: user ? publicUser(user) : null });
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
  };
  db.data.users.push(user);
  req.session.userEmail = user.email;
  await db.write();
  res.send({ ok: true, user: publicUser(user) });
});

app.post('/auth/login', (req, res) => {
  const user = findUser(req.body.email);
  if (!user || !bcrypt.compareSync(req.body.password || '', user.password)) {
    return res.status(401).send({ ok: false, message: 'Your login credentials are invalid.' });
  }
  req.session.userEmail = user.email;
  res.send({ ok: true, user: publicUser(user) });
});

app.post('/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.send({ ok: true });
  });
});

app.get('*', (req, res) => {
  res.sendFile(`${__dirname}public/index.html`);
});

app.listen(port, host, () => {
  console.log(`Classic auth starter listening on http://localhost:${port}`);
});
