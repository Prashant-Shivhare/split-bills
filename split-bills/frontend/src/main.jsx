import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Login from './Login.jsx';
import Groups from './Groups.jsx';
import Group from './Group.jsx';
import './styles.css';

function initials(name) {
  return name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [groupId, setGroupId] = useState(null);

  if (!user) return <Login onLogin={setUser} />;
  const logout = () => { localStorage.clear(); setUser(null); setGroupId(null); };

  return (
    <div className="app-shell">
      <header className="app-header">
        <button className="brand-button" onClick={() => setGroupId(null)} aria-label="Go to groups">
          <div className="brand-mark small"><span>₹</span></div>
          <strong>Split Bills</strong>
        </button>
        <div className="user-menu">
          <span className="avatar lavender">{initials(user.name)}</span>
          <div><span>Signed in as</span><strong>{user.name}</strong></div>
          <button className="logout-button" onClick={logout}>Log out</button>
        </div>
      </header>
      {groupId
        ? <Group id={groupId} onBack={() => setGroupId(null)} />
        : <Groups userId={user.id} onOpen={setGroupId} />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
