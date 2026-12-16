import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="logo footer-logo">
            <span className="logo-mark" aria-hidden>
              ✦
            </span>
            <span className="logo-text">WISHLY</span>
          </div>
          <p className="footer-tagline">
            გახდი მიზეზი, რის გამოც ვიღაცის სურვილი ახდება.
          </p>
        </div>
        <div>
          <h4>ნავიგაცია</h4>
          <Link to="/explore">სურვილების აღმოჩენა</Link>
          <Link to="/create">სურვილის გაზიარება</Link>
          <Link to="/completed">შესრულებული სურვილები</Link>
        </div>
        <div>
          <h4>ანგარიში</h4>
          <Link to="/login">შესვლა</Link>
          <Link to="/register">რეგისტრაცია</Link>
          <Link to="/dashboard">პირადი დაფა</Link>
        </div>
        <div>
          <h4>კონფიდენციალურობა</h4>
          <p className="footer-note">
            საჯაროდ მხოლოდ ანონიმური სახელები ჩანს. ელფოსტა და პირადი მონაცემები
            დაცულია.
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} WISHLY · საქართველო</p>
      </div>
    </footer>
  );
}
