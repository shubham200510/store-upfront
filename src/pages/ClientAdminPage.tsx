import { Link } from 'react-router-dom';

export default function ClientAdminPage() {
  return (
    <main className="mx-auto max-w-xl space-y-4 px-6 py-12">
      <h1 className="text-2xl font-semibold">Manage your business</h1>
      <p>Business management will be available in Step 6.</p>
      <Link className="inline-block underline underline-offset-4" to="/">Back to home</Link>
    </main>
  );
}
