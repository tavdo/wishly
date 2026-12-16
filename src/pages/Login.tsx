import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

export function Login() {
  const { login, currentUser } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (currentUser) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('შეავსე ყველა ველი.');
      return;
    }
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || 'შეცდომა');
      return;
    }
    toast('წარმატებით შეხვედი');
    navigate(from, { replace: true });
  };

  return (
    <div className="page">
      <div className="container">
        <form className="card auth-card form-stack" onSubmit={onSubmit}>
          <h1>შესვლა</h1>
          <p className="auth-sub">შედი ანონიმური ანგარიშით და გააგრძელე სიკეთე.</p>

          <div className="form-group">
            <label htmlFor="email">ელფოსტა</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">პაროლი</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {error ? <span className="error">{error}</span> : null}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            შესვლა
          </button>
          <div className="auth-links">
            <Link to="/forgot-password">დაგავიწყდა პაროლი?</Link>
            <br />
            არ გაქვს ანგარიში? <Link to="/register">რეგისტრაცია</Link>
          </div>
          <p className="hint" style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            დემო: dreamer1@example.com / wishly123
            <br />
            ადმინი: admin@wishly.ge / admin123
          </p>
        </form>
      </div>
    </div>
  );
}
