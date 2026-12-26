// All amounts are integers in paise.
export function splitEqually(amount, memberIds) {
  const base = Math.floor(amount / memberIds.length);
  const remainder = amount % memberIds.length;
  // The first `remainder` members pay 1 paisa extra, so shares add up exactly.
  return Object.fromEntries(memberIds.map((id, i) => [id, base + (i < remainder ? 1 : 0)]));
}

// Positive: others owe this member. Negative: this member owes.
export function calculateBalances(memberIds, expenses, settlements) {
  const balances = Object.fromEntries(memberIds.map((id) => [id, 0]));
  for (const { amount, paidBy, shares } of expenses) {
    balances[paidBy] += amount;
    for (const [id, share] of Object.entries(shares)) balances[id] -= share;
  }
  for (const { from, to, amount } of settlements) {
    balances[from] += amount;
    balances[to] -= amount;
  }
  return balances;
}

// Greedy matching of people who owe with people who are owed.
export function suggestPayments(balances) {
  const entries = Object.entries(balances);
  const debtors = entries.filter(([, b]) => b < 0).map(([id, b]) => ({ id, due: -b }));
  const creditors = entries.filter(([, b]) => b > 0).map(([id, b]) => ({ id, due: b }));
  const payments = [];
  let d = 0;
  let c = 0;
  while (d < debtors.length && c < creditors.length) {
    const amount = Math.min(debtors[d].due, creditors[c].due);
    payments.push({ from: debtors[d].id, to: creditors[c].id, amount });
    debtors[d].due -= amount;
    creditors[c].due -= amount;
    if (debtors[d].due === 0) d++;
    if (creditors[c].due === 0) c++;
  }
  return payments;
}
