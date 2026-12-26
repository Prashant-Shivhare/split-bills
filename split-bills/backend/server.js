import express from 'express';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { splitEqually, calculateBalances, suggestPayments } from './split.js';

const { JWT_SECRET, DEMO_PASSWORD, PORT = 4000 } = process.env;
if (!JWT_SECRET || !DEMO_PASSWORD) throw new Error('Set JWT_SECRET and DEMO_PASSWORD in .env');

// In-memory storage, seeded on every start.
const users = [
  { id: 'u1', username: 'amit', name: 'Amit' },
  { id: 'u2', username: 'riya', name: 'Riya' },
  { id: 'u3', username: 'neha', name: 'Neha' },
];
const groups = [];

const app = express();
app.use(express.json());

const fail = (res, status, error) => res.status(status).json({ error });
const isText = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 100;

app.post('/login', (req, res) => {
  const { username, password } = req.body ?? {};
  const user = users.find((u) => u.username === username);
  if (!user || password !== DEMO_PASSWORD) return fail(res, 401, 'Wrong username or password');
  res.json({ token: jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '8h' }), user });
});

// Every route below needs a valid token.
app.use((req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    req.userId = jwt.verify(token, JWT_SECRET).sub;
    next();
  } catch {
    fail(res, 401, 'Please log in');
  }
});

app.get('/users', (req, res) => res.json(users));

app.get('/groups', (req, res) => res.json(
  groups.filter((g) => g.memberIds.includes(req.userId))
    .map(({ id, name, memberIds }) => ({ id, name, memberIds })),
));

app.post('/groups', (req, res) => {
  const { name, memberIds } = req.body ?? {};
  if (!isText(name)) return fail(res, 400, 'Group name is required (max 100 characters)');
  if (!Array.isArray(memberIds) || !memberIds.every((id) => users.some((u) => u.id === id)))
    return fail(res, 400, 'memberIds must be a list of existing user ids');
  const members = [...new Set([req.userId, ...memberIds])];
  if (members.length < 2) return fail(res, 400, 'A group needs at least 2 members');
  const group = { id: randomUUID(), name: name.trim(), memberIds: members, expenses: [], settlements: [] };
  groups.push(group);
  res.status(201).json({ id: group.id, name: group.name, memberIds: members });
});

function requireMember(req, res, next) {
  const group = groups.find((g) => g.id === req.params.id);
  if (!group) return fail(res, 404, 'Group not found');
  if (!group.memberIds.includes(req.userId)) return fail(res, 403, 'You are not a member of this group');
  req.group = group;
  next();
}

const balancesOf = (g) => calculateBalances(g.memberIds, g.expenses, g.settlements);

app.get('/groups/:id', requireMember, (req, res) => {
  const { id, name, memberIds, expenses, settlements } = req.group;
  const balances = balancesOf(req.group);
  res.json({
    id, name, expenses, settlements,
    members: memberIds.map((m) => ({ ...users.find((u) => u.id === m), balance: balances[m] })),
    suggestions: suggestPayments(balances),
  });
});

app.post('/groups/:id/expenses', requireMember, (req, res) => {
  const { description, amount, paidBy } = req.body ?? {};
  const { memberIds, expenses } = req.group;
  if (!isText(description)) return fail(res, 400, 'Description is required (max 100 characters)');
  if (!Number.isInteger(amount) || amount < 100 || amount > 10_000_000)
    return fail(res, 400, 'Amount must be whole paise between ₹1 and ₹1,00,000');
  if (!memberIds.includes(paidBy)) return fail(res, 400, 'paidBy must be a member of the group');
  const expense = {
    id: randomUUID(), description: description.trim(), amount, paidBy,
    shares: splitEqually(amount, memberIds), createdAt: new Date().toISOString(),
  };
  expenses.unshift(expense); // newest first
  res.status(201).json(expense);
});

app.post('/groups/:id/settlements', requireMember, (req, res) => {
  const { from, to, amount } = req.body ?? {};
  const { memberIds, settlements } = req.group;
  if (!memberIds.includes(from) || !memberIds.includes(to) || from === to)
    return fail(res, 400, 'from and to must be two different group members');
  const balances = balancesOf(req.group);
  const max = Math.max(0, Math.min(-balances[from], balances[to]));
  if (!Number.isInteger(amount) || amount <= 0 || amount > max)
    return fail(res, 400, `Amount must be positive and at most ${max} paise for these two members`);
  const settlement = { id: randomUUID(), from, to, amount };
  settlements.unshift(settlement);
  res.status(201).json(settlement);
});

app.use((err, req, res, next) =>
  fail(res, err.status ?? 500, err.status === 400 ? 'Invalid JSON body' : 'Something went wrong'));

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
