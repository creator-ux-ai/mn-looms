import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({
    loading: true,
    serverReachable: true,
    dbConnected: true,
    adminExists: true,
    reason: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (admin) {
      navigate('/admin', { replace: true });
    }
  }, [admin, navigate]);

  useEffect(() => {
    async function checkSetup() {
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
    checkSetup();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid login credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-loom-ivory px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-loom-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Storefront
        </Link>

        <div className="rounded-3xl border border-loom-stone bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-loom-navy text-loom-gold">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-loom-navy">MN Looms Admin</h1>
              <p className="text-xs text-slate-500">Mill Management & Payment Verification</p>
            </div>
          </div>

          {!status.loading && !status.serverReachable && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                <div>
                  <p className="font-bold">Backend API Not Reachable</p>
                  <p className="mt-1 leading-relaxed">
                    The frontend cannot connect to the Express backend. If you deployed frontend and
                    backend separately (e.g. Vercel + Render), add <code>VITE_API_URL</code> with
                    your backend URL in your frontend host settings and redeploy.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!status.loading && status.serverReachable && !status.dbConnected && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold">MongoDB Not Connected Yet</p>
                  <p className="mt-1 leading-relaxed">
                    Add <code>MONGODB_URI</code> and <code>JWT_SECRET</code> in your hosting
                    platform&apos;s <strong>Environment Variables</strong> (or <code>server/.env</code>{' '}
                    locally), and allow <code>0.0.0.0/0</code> in MongoDB Atlas Network Access.
                  </p>
                  {status.reason && (
                    <p className="mt-1.5 rounded bg-amber-100/80 px-2 py-1 font-mono text-[11px]">
                      Details: {status.reason}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {!status.loading && status.serverReachable && status.dbConnected && !status.adminExists && (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <p className="font-bold">First-Time Setup Required</p>
              <p className="mt-1">
                No admin account exists yet. Create your secure admin account first.
              </p>
              <Link
                to="/admin/setup"
                className="mt-3 inline-block rounded-full bg-loom-navy px-4 py-2 text-xs font-semibold text-white hover:bg-loom-copper"
              >
                Create First Admin Account
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourmill.com"
                className="mt-1.5 w-full rounded-xl border border-loom-stone bg-loom-ivory px-4 py-2.5 text-sm outline-none focus:border-loom-copper"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
              disabled={submitting || !status.serverReachable || !status.dbConnected}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-loom-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
