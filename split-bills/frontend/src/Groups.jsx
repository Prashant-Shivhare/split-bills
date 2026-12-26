import { useEffect, useState } from 'react';
import { api } from './api.js';
import { useRequest } from './useRequest.jsx';

const initials = (name) => name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
const avatars = ['lavender', 'peach', 'mint', 'blue'];

export default function Groups({ userId, onOpen }) {
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState([]);
  const load = useRequest();
  const create = useRequest();

  useEffect(() => {
    load.run(async () => {
      setUsers(await api('/users'));
      setGroups(await api('/groups'));
    });
  }, []);

  const toggle = (id) =>
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  function submit(e) {
    e.preventDefault();
    create.run(async () => {
      const group = await api('/groups', { name, memberIds: selected });
      setGroups((current) => [...current, group]);
      setName('');
      setSelected([]);
    }, 'Group created');
  }

  return (
    <main className="app-main dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>My groups</h1>
        </div>
        <div className="heading-stat"><span>Active groups</span><strong>{groups.length}</strong></div>
      </div>

      {load.busy && <div className="loading-state"><span /> Loading your groups…</div>}
      {load.notice}

      {!load.busy && groups.length === 0 && (
        <section className="empty-card">
          <div className="empty-icon">↗</div>
          <div><h3>No groups yet</h3><p>Create your first group to start sharing expenses.</p></div>
        </section>
      )}

      <section className="group-grid">
        {groups.map((g, index) => (
          <button className="group-card" key={g.id} onClick={() => onOpen(g.id)}>
            <div className={`group-icon ${avatars[index % avatars.length]}`}>
              {g.name?.slice(0, 1).toUpperCase()}
            </div>
            <div className="group-card-copy">
              <h3>{g.name}</h3>
              <p>{g.memberIds?.length ?? 0} members</p>
            </div>
            <span className="card-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </section>

      <section className="create-panel">
        <form onSubmit={submit}>
          <div className="section-heading">
            <div><p className="eyebrow">NEW SPACE</p><h2>Create a group</h2></div>
          </div>
          <label>
            <span>Group name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Goa trip" maxLength={100} required />
          </label>
          <fieldset>
            <legend>Add members</legend>
            <div className="member-options">
              {users.filter((u) => u.id !== userId).map((u, index) => (
                <label key={u.id} className={`member-option ${selected.includes(u.id) ? 'selected' : ''}`}>
                  <input type="checkbox" checked={selected.includes(u.id)} onChange={() => toggle(u.id)} />
                  <span className={`avatar ${avatars[index % avatars.length]}`}>{initials(u.name)}</span>
                  <span className="member-name">{u.name}</span>
                  <span className="checkmark">✓</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button className="primary-button" disabled={create.busy}>{create.busy ? 'Creating…' : 'Create group'} <span aria-hidden="true">→</span></button>
          {create.notice}
        </form>
      </section>
    </main>
  );
}
