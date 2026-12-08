import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';

export default function AdminSetupPage() {
  const { setupFirstAdmin } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState({
    loading: true,
    serverReachable: true,
    dbConnected: false,
    adminExists: false,
    reason: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function check() {
      try {
        const data = await apiRequest('/api/admin/auth/setup-status');
        setStatus({
          loading: false,
          serverReachable: true,
          dbConnected: Boolean(data.dbConnected),
          adminExists: Boolean(data.adminExists),
          reason: data.reason || '',
        });
      } catch (err) {
        setStatus({
          loading: false,
          serverReachable: false,
          dbConnected: false,
          adminExists: false,
          reason: err.message || 'Cannot reach backend API server.',
        });
      }
    }
    check();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await setupFirstAdmin(name, email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create admin account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-loom-ivory px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/admin/login"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-loom-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Admin Login
        </Link>

        <div className="rounded-3xl border border-loom-stone bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-loom-copper text-white">
              <ShieldPlus className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-loom-navy">First Admin Setup</h1>
              <p className="text-xs text-slate-500">One-time secure owner account creation</p>
            </div>
          </div>

          {!status.loading && !status.serverReachable ? (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
              <p className="font-bold">Backend API Not Reachable</p>
              <p className="mt-1">
                Set <code>VITE_API_URL</code> to your deployed backend URL in your frontend hosting
                settings and redeploy.
              </p>
            </div>
          ) : !status.loading && !status.dbConnected ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <p className="font-bold">MongoDB Not Connected Yet</p>
              <p className="mt-1">
                Configure <code>MONGODB_URI</code> and <code>JWT_SECRET</code> in your hosting
                Environment Variables (or <code>server/.env</code>) and allow <code>0.0.0.0/0</code>{' '}
                in MongoDB Atlas Network Access.
              </p>
              {status.reason && (
                <p className="mt-1.5 rounded bg-amber-100/80 px-2 py-1 font-mono text-[11px]">
                  Details: {status.reason}
                </p>
              )}
            </div>
          ) : !status.loading && status.adminExists ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                An admin account is already registered. For security, setup is locked.
              </div>
              <Link
                to="/admin/login"
                className="block w-full rounded-full bg-loom-navy py-3 text-center text-sm font-semibold text-white"
              >
                Go to Admin Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rajesh Patel"
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@mnlooms.com"
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-loom-copper px-6 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper-dark disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Admin Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
