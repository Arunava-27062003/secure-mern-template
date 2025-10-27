
export default function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-2">Unauthorized</h2>
        <p>You don’t have permission to view this page.</p>
      </div>
    </div>
  );
}
