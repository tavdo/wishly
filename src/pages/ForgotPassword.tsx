import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

export function ForgotPassword() {
  const { users } = useApp();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    setSent(true);
    if (exists) {
      toast('პაროლის აღდგენის ბმული გაგზავნილია (დემო)');
    } else {
      toast('თუ ანგარიში არსებობს, ბმული გამოგეგზავნებათ', 'info');
    }
  };

  return (
    <div className="page">
      <div className="container">
        <form className="card auth-card form-stack" onSubmit={onSubmit}>
          <h1>პაროლის აღდგენა</h1>
          <p className="auth-sub">შეიყვანე ელფოსტა და გამოგიგზავნით აღდგენის ბმულს.</p>
          {sent ? (
            <>
              <p style={{ textAlign: 'center' }}>
                შეამოწმე ელფოსტა. დემო რეჟიმში შეგიძლია პირდაპირ გადახვიდე
                აღდგენის გვერდზე.
              </p>
              <Link
                to={`/reset-password?email=${encodeURIComponent(email)}`}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                პაროლის შეცვლა
              </Link>
            </>
          ) : (
            <>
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
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                გაგზავნა
              </button>
            </>
          )}
          <div className="auth-links">
            <Link to="/login">უკან შესვლაზე</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
