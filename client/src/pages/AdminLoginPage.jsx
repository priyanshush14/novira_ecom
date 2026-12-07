import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const { adminUser, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (adminUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      if (!err.response || err.response.status >= 500) {
        setError('Cannot reach the Novira API server (port 5000). Please ensure the backend server is running.');
      } else {
        setError(err.response?.data?.message || 'Invalid admin credentials');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-alabaster flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-ivory border border-sand rounded-card p-8 shadow-studio space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-11 h-11 rounded-full bg-linen flex items-center justify-center text-espresso">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-charcoal">
            NOVIRA Studio Admin
          </h1>
          <p className="text-sm text-stone">
            Sign in to manage products, 3D models, WhatsApp orders, and analytics.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-btn bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@novira.in"
              className="w-full px-3.5 py-2.5 rounded-btn bg-linen border border-sand text-sm text-charcoal"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-btn bg-linen border border-sand text-sm text-charcoal"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-btn bg-espresso text-ivory text-sm font-medium hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In to Studio'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-sand">
          <Link to="/" className="text-xs text-stone hover:text-charcoal underline">
            ← Return to Customer Storefront
          </Link>
        </div>
      </div>
    </main>
  );
}
