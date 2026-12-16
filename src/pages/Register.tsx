import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

function suggestUsername(existing: string[]) {
  let name = '';
  for (let i = 0; i < 40; i += 1) {
    const n = Math.floor(100 + Math.random() * 900);
    name = `მეოცნებე #${n}`;
    if (!existing.includes(name)) return name;
  }
  return `მეოცნებე #${Date.now().toString().slice(-3)}`;
}

export function Register() {
  const { register, logout, currentUser, users } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const takenNames = useMemo(() => users.map((u) => u.anonymousUsername), [users]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [anonymousUsername, setAnonymousUsername] = useState(() =>
    suggestUsername(takenNames),
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (currentUser) {
    return (
      <div className="page">
        <div className="container">
          <div className="card auth-card form-stack">
            <h1>უკვე შესული ხარ</h1>
            <p className="auth-sub">
              ახალი ანგარიშის შესაქმნელად ჯერ გამოდი ({currentUser.anonymousUsername}).
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                logout();
                toast('გამოხვედი ანგარიშიდან', 'info');
              }}
            >
              გამოსვლა და რეგისტრაცია
            </button>
            <div className="auth-links">
              <Link to="/dashboard">დაფაზე დაბრუნება</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password || !confirm) {
      setError('შეავსე ელფოსტა და პაროლი.');
      return;
    }
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setError('შეიყვანე სწორი ელფოსტა (მაგ. name@mail.com).');
      return;
    }
    if (password !== confirm) {
      setError('პაროლები არ ემთხვევა.');
      return;
    }
    if (password.length < 6) {
      setError('პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.');
      return;
    }

    setSubmitting(true);
    try {
      const result = register({
        email: trimmedEmail,
        password,
        anonymousUsername: anonymousUsername.trim(),
      });
      if (!result.ok) {
        setError(result.error || 'რეგისტრაცია ვერ მოხერხდა.');
        return;
      }
      toast('ანგარიში შეიქმნა!');
      navigate('/dashboard', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <form className="card auth-card form-stack" onSubmit={onSubmit} noValidate>
          <h1>რეგისტრაცია</h1>
          <p className="auth-sub">
            ელფოსტა საჯაროდ არასოდეს გამოჩნდება — მხოლოდ ანონიმური სახელი.
          </p>

          <div className="form-group">
            <label htmlFor="email">ელფოსტა</label>
            <input
              id="email"
              type="text"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@mail.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="anon">ანონიმური სახელი</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                id="anon"
                value={anonymousUsername}
                onChange={(e) => setAnonymousUsername(e.target.value)}
                placeholder="მაგ. მეოცნებე #812"
                autoComplete="username"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                aria-label="ახალი სახელის გენერაცია"
                onClick={() => setAnonymousUsername(suggestUsername(takenNames))}
              >
                <RefreshCw size={16} />
              </button>
            </div>
            <span className="hint">თუ ცარიელს დატოვებ, ავტომატურად შეიქმნება უნიკალური სახელი.</span>
          </div>

          <div className="form-group">
            <label htmlFor="password">პაროლი</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="მინიმუმ 6 სიმბოლო"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirm">გაიმეორე პაროლი</label>
            <input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          {error ? <span className="error">{error}</span> : null}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'იტვირთება...' : 'რეგისტრაცია'}
          </button>

          <div className="auth-links">
            უკვე გაქვს ანგარიში? <Link to="/login">შესვლა</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
