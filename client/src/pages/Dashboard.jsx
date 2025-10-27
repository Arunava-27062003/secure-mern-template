import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [adminData, setAdminData] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/data/dashboard');
        setData(res.data);
      } catch (err) {
        // ignore
      }
    };
    fetch();
  }, []);

  const getAdmin = async () => {
    try {
      const res = await api.get('/data/admin');
      setAdminData(res.data);
    } catch (err) {
      setAdminData({ error: err?.response?.data?.message || 'Forbidden' });
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <div className="p-4 bg-white shadow rounded">
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </div>

      <div>
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={getAdmin}>Fetch Admin-only data</button>
        {adminData && <div className="mt-2 p-3 bg-white rounded shadow"><pre>{JSON.stringify(adminData, null, 2)}</pre></div>}
      </div>
    </div>
  );
}
