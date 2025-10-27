import React, { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';

export default function Navbar({ onToggle, collapsed }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { auth, logout } = useAuthContext();

  return (
    <nav className="bg-white shadow p-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={onToggle} className="p-2 rounded hover:bg-gray-100">
          {collapsed ? '☰' : '≡'}
        </button>
        <h1 className="text-xl font-semibold">Secure MERN App</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button onClick={() => setNotifOpen(v => !v)} className="p-2">
            🔔
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border rounded shadow p-2">
              <div className="text-sm">No new notifications</div>
            </div>
          )}
        </div>

        <div className="relative">
          <button onClick={() => setProfileOpen(v => !v)} className="p-2">
            {auth?.user?.email ? auth.user.email.split('@')[0] : 'Profile'}
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border rounded shadow p-2">
              <a className="block p-1 hover:bg-gray-100" href="/settings">Settings</a>
              <button className="w-full text-left p-1 hover:bg-gray-100" onClick={() => logout()}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
