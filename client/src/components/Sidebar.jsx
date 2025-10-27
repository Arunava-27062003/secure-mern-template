import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';

export default function Sidebar({ collapsed }) {
  const { auth } = useAuthContext();
  const role = auth?.user?.role || 'user';

  return (
    <aside className={`bg-gray-800 text-white transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4">
        <div className="mb-4">
          <div className="font-bold text-lg">Logo</div>
          {!collapsed && <div className="text-xs opacity-75">Secure MERN</div>}
        </div>

        <nav className="flex flex-col gap-1">
          <Link className="p-2 rounded hover:bg-gray-700" to="/dashboard">
            <span className="inline-block w-6">🏠</span>
            {!collapsed && <span>Dashboard</span>}
          </Link>

          {(role === 'admin' || role === 'super-admin') && (
            <div>
              <div className="p-2 text-xs opacity-80">Reports</div>
              <Link className="p-2 rounded hover:bg-gray-700 ml-2" to="/reports/sales">
                <span className="inline-block w-6">📈</span>
                {!collapsed && <span>Sales Report</span>}
              </Link>
              <Link className="p-2 rounded hover:bg-gray-700 ml-2" to="/reports/analytics">
                <span className="inline-block w-6">🔍</span>
                {!collapsed && <span>User Analytics</span>}
              </Link>
            </div>
          )}

          <Link className="p-2 rounded hover:bg-gray-700" to="/settings">
            <span className="inline-block w-6">⚙️</span>
            {!collapsed && <span>Settings</span>}
          </Link>

          {role === 'super-admin' && (
            <Link className="p-2 rounded hover:bg-gray-700" to="/admin">
              <span className="inline-block w-6">🛡️</span>
              {!collapsed && <span>Admin Panel</span>}
            </Link>
          )}
        </nav>
      </div>
    </aside>
  );
}
