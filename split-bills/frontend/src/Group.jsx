import { useEffect, useState } from 'react';
import { api, formatRupees, toPaise } from './api.js';
import { useRequest } from './useRequest.jsx';

const avatarColors = ['lavender', 'peach', 'mint', 'blue'];

export default function Group({ id, onBack }) {
  const [group, setGroup] = useState(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const load = useRequest();
  const save = useRequest();

  const refresh = async () => setGroup(await api(`/groups/${id}`));
  useEffect(() => { load.run(refresh); }, [id]);

  if (!group) return <main className="app-main"><button className="back-button" onClick={onBack}>← <span>Back to groups</span></button>{load.busy && <div className="loading-state"><span /> Loading group…</div>}{load.notice}</main>;

  const nameOf = (userId) => group.members.find((m) => m.id === userId)?.name;
  const initials = (name) => name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  function addExpense(e) {
    e.preventDefault();
    save.run(async () => {
      const paise = toPaise(amount);
      if (paise === null) throw new Error('Enter an amount like 900 or 900.50');
      await api(`/groups/${id}/expenses`, { description, amount: paise, paidBy: paidBy || group.members[0].id });
      setDescription('');
      setAmount('');
      await refresh();
    }, 'Expense added');
  }

  const settle = (payment) => save.run(async () => {
    await api(`/groups/${id}/settlements`, payment);
    await refresh();
  }, 'Payment recorded');

  const total = group.expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <main className="app-main group-page">
      <div className="group-topbar">
        <button className="back-button" onClick={onBack}>← <span>Back to groups</span></button>
        <div className="group-title">
          <div className="group-icon lavender">{group.name?.slice(0, 1).toUpperCase()}</div>
          <div><p className="eyebrow">GROUP</p><h1>{group.name}</h1></div>
        </div>
      </div>

      <div className="group-layout">
        <div className="group-content">
          <section className="summary-grid">
            <article className="summary-card total-card">
              <p>Total expenses</p><strong>{formatRupees(total)}</strong><span>{group.expenses.length} transaction{group.expenses.length === 1 ? '' : 's'}</span>
            </article>
            <article className="summary-card"><p>Group members</p><strong>{group.members.length}</strong><span>Everyone split equally</span></article>
          </section>

          <section className="content-card">
            <div className="section-heading"><div><p className="eyebrow">BALANCES</p><h2>Who owes what</h2></div></div>
            <div className="balance-list">
              {group.members.map((m, index) => (
                <div className="balance-row" key={m.id}>
                  <span className={`avatar ${avatarColors[index % avatarColors.length]}`}>{initials(m.name)}</span>
                  <strong>{m.name}</strong>
                  <span className={m.balance > 0 ? 'balance-positive' : m.balance < 0 ? 'balance-negative' : 'balance-neutral'}>
                    {m.balance > 0 ? '+' : ''}{formatRupees(m.balance)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="content-card">
            <div className="section-heading"><div><p className="eyebrow">SETTLE UP</p><h2>Suggested payments</h2></div></div>
            {group.suggestions.length === 0 ? (
              <div className="settled-state"><span>✓</span><div><strong>Everyone is settled</strong><p>No outstanding payments.</p></div></div>
            ) : (
              <div className="settlement-list">
                {group.suggestions.map((s) => (
                  <div className="settlement-row" key={`${s.from}-${s.to}`}>
                    <div className="payment-copy"><strong>{nameOf(s.from)}</strong><span>pays</span><strong>{nameOf(s.to)}</strong></div>
                    <strong className="payment-amount">{formatRupees(s.amount)}</strong>
                    <button className="secondary-button" disabled={save.busy} onClick={() => settle(s)}>Mark paid</button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="content-card">
            <div className="section-heading"><div><p className="eyebrow">ACTIVITY</p><h2>Expenses</h2></div></div>
            {group.expenses.length === 0 ? <p className="empty-text">No expenses yet.</p> : (
              <div className="expense-list">
                {group.expenses.map((x) => (
                  <div className="expense-row" key={x.id}>
                    <span className="expense-icon">↗</span>
                    <div className="expense-copy"><strong>{x.description}</strong><span>Paid by {nameOf(x.paidBy)}</span></div>
                    <strong>{formatRupees(x.amount)}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="expense-form-card">
          <form onSubmit={addExpense}>
            <div className="section-heading"><div><p className="eyebrow">NEW EXPENSE</p><h2>Add an expense</h2></div></div>
            <label><span>Description</span><input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Dinner, taxi, hotel…" maxLength={100} required /></label>
            <label><span>Amount</span><div className="amount-input"><b>₹</b><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required /></div></label>
            <label><span>Paid by</span><select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>{group.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
            <div className="split-note"><span>↔</span><p><strong>Split equally</strong><br />Shared by all {group.members.length} members</p></div>
            <button className="primary-button" disabled={save.busy}>{save.busy ? 'Adding…' : 'Add expense'} <span aria-hidden="true">→</span></button>
            {save.notice}
          </form>
        </aside>
      </div>
    </main>
  );
}
