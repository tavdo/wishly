import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

export function ResetPassword() {
  const [params] = useSearchParams();
  const emailParam = params.get('email') || '';
  const { resetPassword } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.');
      return;
    }
    if (password !== confirm) {
      setError('პაროლები არ ემთხვევა.');
      return;
    }
    const result = resetPassword(email, password);
    if (!result.ok) {
      setError(result.error || 'აღდგენა ვერ მოხერხდა.');
      return;
    }
    toast('პაროლი განახლდა — შედი ახალი პაროლით');
    navigate('/login');
  };

  return (
    <div className="page">
      <div className="container">
        <form className="card auth-card form-stack" onSubmit={onSubmit}>
          <h1>ახალი პაროლი</h1>
          <p className="auth-sub">შეიყვანე ახალი პაროლი ანგარიშისთვის.</p>
          <div className="form-group">
            <label htmlFor="email">ელფოსტა</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">ახალი პაროლი</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirm">გაიმეორე პაროლი</label>
            <input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {error ? <span className="error">{error}</span> : null}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            შენახვა
          </button>
          <div className="auth-links">
            <Link to="/login">შესვლა</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
