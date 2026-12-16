import { Link } from 'react-router-dom';
import { Gift, HeartHandshake, Sparkles } from 'lucide-react';
import { WishCard } from '../components/WishCard';
import { useApp } from '../context/AppContext';
import { testimonials } from '../data/seed';

export function Home() {
  const { wishes, users, contributions } = useApp();

  const featured = [...wishes]
    .filter((w) => w.status === 'active')
    .sort((a, b) => b.supportersCount - a.supportersCount)
    .slice(0, 3);

  const fulfilled = [...wishes]
    .filter((w) => w.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.completedAt || b.createdAt).getTime() -
        new Date(a.completedAt || a.createdAt).getTime(),
    )
    .slice(0, 3);

  const stats = [
    { value: users.filter((u) => u.role === 'user').length, label: 'მომხმარებელი' },
    { value: wishes.length, label: 'გამოქვეყნებული სურვილი' },
    { value: wishes.filter((w) => w.status === 'completed').length, label: 'შესრულებული' },
    { value: contributions.length, label: 'მხარდაჭერა' },
  ];

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="hero-kicker fade-up">ანონიმური სიკეთის პლატფორმა · საქართველო</p>
          <div className="ornament fade-up" />
          <h1 className="fade-up fade-up-delay-1">
            გახდი მიზეზი, რის გამოც ვიღაცის სურვილი ახდება.
          </h1>
          <p className="hero-desc fade-up fade-up-delay-2">
            გააზიარე შენი სურვილი ან დაეხმარე სხვას ოცნების ახდენაში. ზოგჯერ ერთი
            პატარა სიკეთე ვიღაცისთვის მთელ სამყაროს ცვლის.
          </p>
          <div className="hero-actions fade-up fade-up-delay-3">
            <Link to="/create" className="btn btn-primary btn-lg">
              ჩემი სურვილის გაზიარება
            </Link>
            <Link to="/explore" className="btn btn-outline btn-lg">
              სურვილების აღმოჩენა
            </Link>
          </div>
        </div>
        <div className="hero-ornament" aria-hidden />
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>როგორ მუშაობს</h2>
            <div className="ornament center" />
            <p>სამი მარტივი ნაბიჯი — ანონიმურად, უსაფრთხოდ და სითბოთი.</p>
          </div>
          <div className="steps-grid">
            <article className="card step-card">
              <div className="step-num">1</div>
              <Sparkles size={22} color="#9E2A47" />
              <h3>გააზიარე სურვილი</h3>
              <p>ანონიმურად გამოაქვეყნე ის, რაც გჭირდება ან რაზეც ოცნებობ.</p>
            </article>
            <article className="card step-card">
              <div className="step-num">2</div>
              <Gift size={22} color="#D98245" />
              <h3>იპოვე ან დაეხმარე</h3>
              <p>აღმოაჩინე სურვილები და აირჩიე ფიზიკური საჩუქარი ან თანხობრივი დახმარება.</p>
            </article>
            <article className="card step-card">
              <div className="step-num">3</div>
              <HeartHandshake size={22} color="#2E6F5E" />
              <h3>შეცვალე ვიღაცის დღე</h3>
              <p>სიკეთე რჩება ანონიმური — მაგრამ მისი ეფექტი რეალური და ხილულია.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <h2>რჩეული სურვილები</h2>
            <div className="ornament center" />
            <p>სურვილები, რომლებსაც ყველაზე მეტი მხარდაჭერა აქვთ ამჟამად.</p>
          </div>
          <div className="wish-grid">
            {featured.map((wish) => (
              <WishCard key={wish.id} wish={wish} />
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link to="/explore" className="btn btn-outline">
              ყველა სურვილის ნახვა
            </Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <h2>ახლახან შესრულებული</h2>
            <div className="ornament center" />
            <p>როცა უცნობი სიკეთე ოცნებას ახდენს.</p>
          </div>
          <div className="wish-grid">
            {fulfilled.map((wish) => (
              <WishCard key={wish.id} wish={wish} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="stats-row">
            {stats.map((s) => (
              <div key={s.label} className="card stat-card">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <h2>რას ამბობენ ჩვენი მომხმარებლები</h2>
            <div className="ornament center" />
          </div>
          <div className="testimonials">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="card testimonial">
                <p>„{t.text}“</p>
                <footer className="testimonial-author">
                  {t.anonymousUsername} ·{' '}
                  {t.role === 'dreamer' ? 'მეოცნებე' : 'სურვილის შემსრულებელი'}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <h2>მზად ხარ სიკეთის გასაზიარებლად?</h2>
            <p>
              ერთი მოქმედება შეიძლება იყოს ის მიზეზი, რის გამოც ვიღაცის სურვილი
              ახდება.
            </p>
            <div className="cta-actions">
              <Link to="/create" className="btn btn-primary btn-lg">
                სურვილის გაზიარება
              </Link>
              <Link to="/explore" className="btn btn-outline btn-lg">
                სურვილების აღმოჩენა
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
