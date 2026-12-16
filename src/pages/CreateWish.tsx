import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Gift, HandCoins, Layers } from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { fulfillmentLabel } from '../lib/format';
import type { FulfillmentType, WishCategory } from '../types';

const steps = ['ინფორმაცია', 'ტიპი', 'დეტალები', 'გადახედვა'];

export function CreateWish() {
  const { currentUser, createWish } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('both');
  const [category, setCategory] = useState<WishCategory>('სხვა');
  const [targetAmount, setTargetAmount] = useState(100);
  const [productDetails, setProductDetails] = useState('');
  const [notes, setNotes] = useState('');
  const [city, setCity] = useState('');
  const [showCity, setShowCity] = useState(false);

  if (!currentUser) {
    return (
      <div className="page">
        <div className="container page-narrow">
          <div className="card auth-card">
            <h1>სურვილის გაზიარება</h1>
            <p className="auth-sub">სურვილის გამოსაქვეყნებლად საჭიროა ანგარიში.</p>
            <Link to="/login" state={{ from: '/create' }} className="btn btn-primary" style={{ width: '100%' }}>
              შესვლა
            </Link>
            <div className="auth-links">
              არ გაქვს ანგარიში? <Link to="/register">რეგისტრაცია</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (publishedId) {
    return (
      <div className="page">
        <div className="container page-narrow">
          <div className="card success-banner">
            <div className="check">
              <CheckCircle2 size={32} />
            </div>
            <h1>სურვილი გამოქვეყნდა!</h1>
            <p style={{ color: 'var(--text-2)' }}>
              შენი ანონიმური სურვილი უკვე ხელმისაწვდომია სხვებისთვის.
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link to={`/wishes/${publishedId}`} className="btn btn-primary">
                სურვილის ნახვა
              </Link>
              <Link to="/dashboard?tab=my-wishes" className="btn btn-outline">
                ჩემი სურვილები
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const validateStep = () => {
    const next: Record<string, string> = {};
    if (step === 0) {
      if (title.trim().length < 5) next.title = 'სათაური უნდა იყოს მინიმუმ 5 სიმბოლო.';
      if (description.trim().length < 20)
        next.description = 'აღწერა უნდა იყოს მინიმუმ 20 სიმბოლო.';
    }
    if (step === 2) {
      if (targetAmount <= 0) next.targetAmount = 'ბიუჯეტი უნდა იყოს დადებითი.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const next = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const publish = () => {
    if (!validateStep()) return;
    try {
      const wish = createWish({
        title,
        description,
        category,
        fulfillmentType,
        targetAmount: Number(targetAmount),
        city: city.trim() || undefined,
        showCity,
        imageUrl: imageUrl.trim() || undefined,
        productDetails: productDetails.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      toast('სურვილი წარმატებით გამოქვეყნდა!');
      setPublishedId(wish.id);
    } catch {
      toast('გამოქვეყნება ვერ მოხერხდა', 'error');
    }
  };

  return (
    <div className="page">
      <div className="container page-narrow">
        <h1 className="page-title">სურვილის შექმნა</h1>
        <p className="page-sub">გააზიარე ოცნება ანონიმურად, რამდენიმე მარტივ ნაბიჯში.</p>

        <div className="wizard-steps">
          {steps.map((label, i) => (
            <div
              key={label}
              className={`wizard-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}
            >
              {i + 1}. {label}
            </div>
          ))}
        </div>

        <div className="card">
          {step === 0 && (
            <div className="form-stack">
              <div className="form-group">
                <label htmlFor="title">სურვილის სათაური</label>
                <input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="მაგ. ლეპტოპი სწავლისთვის"
                />
                {errors.title ? <span className="error">{errors.title}</span> : null}
              </div>
              <div className="form-group">
                <label htmlFor="desc">დეტალური აღწერა</label>
                <textarea
                  id="desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="მოგვიყევი, რატომ არის ეს სურვილი მნიშვნელოვანი..."
                  rows={6}
                />
                {errors.description ? (
                  <span className="error">{errors.description}</span>
                ) : null}
              </div>
              <div className="form-group">
                <label htmlFor="img">სურათის ბმული (არასავალდებულო)</label>
                <input
                  id="img"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                />
                <span className="hint">შეგიძლია ჩასვა საჯარო სურათის URL.</span>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="option-grid" style={{ gridTemplateColumns: '1fr' }}>
              {(
                [
                  {
                    type: 'physical' as const,
                    icon: <Gift size={22} color="#D98245" />,
                    title: 'ფიზიკური საჩუქარი',
                    desc: 'ვიღაც იყიდის და მოგაწვდის მოთხოვნილ ნივთს ანონიმურად.',
                  },
                  {
                    type: 'financial' as const,
                    icon: <HandCoins size={22} color="#2E6F5E" />,
                    title: 'ფინანსური დახმარება',
                    desc: 'მხარდამჭერები შეიტანენ თანხას შენი მიზნისთვის.',
                  },
                  {
                    type: 'both' as const,
                    icon: <Layers size={22} color="#9E2A47" />,
                    title: 'ორივე',
                    desc: 'შესაძლებელია როგორც საჩუქარი, ისე ფინანსური მხარდაჭერა.',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  className={`option-card ${fulfillmentType === opt.type ? 'selected' : ''}`}
                  onClick={() => setFulfillmentType(opt.type)}
                >
                  {opt.icon}
                  <h3>{opt.title}</h3>
                  <p>{opt.desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="form-stack">
              <div className="form-group">
                <label htmlFor="cat">კატეგორია</label>
                <select
                  id="cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WishCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="budget">სავარაუდო ბიუჯეტი (₾)</label>
                <input
                  id="budget"
                  type="number"
                  min={1}
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(Number(e.target.value))}
                />
                {errors.targetAmount ? (
                  <span className="error">{errors.targetAmount}</span>
                ) : null}
              </div>
              <div className="form-group">
                <label htmlFor="product">პროდუქტის/სერვისის დეტალები</label>
                <textarea
                  id="product"
                  value={productDetails}
                  onChange={(e) => setProductDetails(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label htmlFor="notes">დამატებითი შენიშვნები</label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label htmlFor="city">ქალაქი (არასავალდებულო)</label>
                <input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="თბილისი"
                />
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={showCity}
                  onChange={(e) => setShowCity(e.target.checked)}
                />
                ქალაქის საჯაროდ ჩვენება
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="form-stack">
              <h3 style={{ margin: 0 }}>გადახედვა</h3>
              <div className="wish-card" style={{ boxShadow: 'none' }}>
                <div className="wish-card-tags">
                  <span className="badge badge-category">{category}</span>
                  <span className="badge badge-soft">
                    {fulfillmentLabel(fulfillmentType)}
                  </span>
                </div>
                <h3 className="wish-card-title">{title}</h3>
                <p className="wish-card-desc">{description}</p>
                <p style={{ margin: 0, fontFamily: 'var(--font-en)', fontWeight: 700 }}>
                  {targetAmount.toLocaleString('ka-GE')}₾
                </p>
                {showCity && city ? (
                  <p className="wish-meta-line">ქალაქი: {city}</p>
                ) : null}
                <p className="wish-meta-line">ავტორი: {currentUser.anonymousUsername}</p>
              </div>
            </div>
          )}

          <div className="wizard-actions">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              უკან
            </button>
            {step < steps.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={next}>
                გაგრძელება
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={publish}>
                სურვილის გამოქვეყნება
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          style={{ marginTop: '1rem' }}
          onClick={() => navigate('/explore')}
        >
          გაუქმება
        </button>
      </div>
    </div>
  );
}
