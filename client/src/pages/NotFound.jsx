import React from 'react';
export default function NotFound(){
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-2">404 — Page not found</h2>
        <p>The page you requested could not be found.</p>
      </div>
    </div>
  );
}
