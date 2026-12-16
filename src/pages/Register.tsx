import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

export function Register() {
  const { register, currentUser } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [anonymousUsername, setAnonymousUsername] = useState('');
  const [error, setError] = useState('');

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password || !confirm || !anonymousUsername.trim()) {
      setError('შეავსე ყველა ველი.');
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
    const result = register({ email, password, anonymousUsername });
    if (!result.ok) {
      setError(result.error || 'შეცდომა');
      return;
    }
    toast('ანგარიში შეიქმნა!');
    navigate('/dashboard');
  };

  return (
    <div className="page">
      <div className="container">
        <form className="card auth-card form-stack" onSubmit={onSubmit}>
          <h1>რეგისტრაცია</h1>
          <p className="auth-sub">
            ელფოსტა საჯაროდ არასოდეს გამოჩნდება — მხოლოდ ანონიმური სახელი.
          </p>

          <div className="form-group">
            <label htmlFor="email">ელფოსტა</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="anon">ანონიმური სახელი</label>
            <input
              id="anon"
              value={anonymousUsername}
              onChange={(e) => setAnonymousUsername(e.target.value)}
              placeholder="მაგ. მეოცნებე #812"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">პაროლი</label>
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
            რეგისტრაცია
          </button>
          <div className="auth-links">
            უკვე გაქვს ანგარიში? <Link to="/login">შესვლა</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
