import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar collapsed={collapsed} />
      <div className="flex-1 flex flex-col">
        <Navbar onToggle={() => setCollapsed(!collapsed)} collapsed={collapsed} />
        <main className="p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
