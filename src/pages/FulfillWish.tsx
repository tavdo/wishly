import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Gift, HandCoins, Shield } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatGEL, fulfillmentLabel } from '../lib/format';
import { simulatePayment } from '../services/paymentService';
import type { FulfillmentType } from '../types';

type Mode = 'physical' | 'financial';
type Step = 'choose' | 'form' | 'review' | 'done';

export function FulfillWish() {
  const { id } = useParams();
  const {
    getWishById,
    currentUser,
    contributeFinancial,
    contributePhysical,
    startConversation,
  } = useApp();
  const { toast } = useToast();
  const wish = id ? getWishById(id) : undefined;

  const [mode, setMode] = useState<Mode | null>(null);
  const [amount, setAmount] = useState(50);
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [step, setStep] = useState<Step>('choose');
  const [doneType, setDoneType] = useState<Mode | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!wish) return;
    const nextMode: Mode | null =
      wish.fulfillmentType === 'both' ? null : (wish.fulfillmentType as Mode);
    setMode(nextMode);
    setAmount(50);
    setCustomAmount('');
    setMessage('');
    setDeliveryNotes('');
    setStep(wish.fulfillmentType === 'both' ? 'choose' : 'form');
    setDoneType(null);
    setSubmitting(false);
  }, [wish?.id, wish?.fulfillmentType]);

  if (!wish || wish.status !== 'active') {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="სურვილის ასრულება შეუძლებელია"
            description="სურვილი არ არის აქტიური ან ვერ მოიძებნა."
            action={
              <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                სურვილების აღმოჩენა
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="page">
        <div className="container page-narrow">
          <div className="card auth-card">
            <h1>სურვილის ასრულება</h1>
            <p className="auth-sub">დასახმარებლად საჭიროა ანგარიშში შესვლა.</p>
            <Link
              to="/login"
              state={{ from: `/fulfill/${wish.id}` }}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              შესვლა
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser.id === wish.userId) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="საკუთარი სურვილის ასრულება შეუძლებელია"
            description="სხვა სურვილებს შეხედე — იქ შეგიძლია სიკეთის გაზიარება."
            action={
              <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                აღმოჩენა
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const remaining = Math.max(0, wish.targetAmount - wish.collectedAmount);
  const effectiveAmount = customAmount ? Number(customAmount) : amount;
  const activeMode = mode;

  const selectMode = (m: Mode) => {
    setMode(m);
    setStep('form');
  };

  const goReview = () => {
    if (!activeMode) {
      toast('აირჩიე შესრულების მეთოდი', 'error');
      return;
    }
    if (activeMode === 'financial') {
      if (!effectiveAmount || effectiveAmount <= 0) {
        toast('აირჩიე ან შეიყვანე თანხა', 'error');
        return;
      }
      if (effectiveAmount > remaining && remaining > 0) {
        toast(`დარჩენილი თანხაა ${formatGEL(remaining)}`, 'info');
      }
    }
    setStep('review');
  };

  const confirm = async () => {
    if (!activeMode || submitting) return;
    setSubmitting(true);
    try {
      if (activeMode === 'financial') {
        const payAmount = Math.min(effectiveAmount, remaining || effectiveAmount);
        const payment = await simulatePayment({
          amount: payAmount,
          currency: 'GEL',
          wishId: wish.id,
          userId: currentUser.id,
          description: wish.title,
        });
        if (!payment.ok) {
          toast('გადახდა ვერ მოხერხდა', 'error');
          return;
        }
        const result = contributeFinancial({
          wishId: wish.id,
          amount: payAmount,
          message: message.trim() || undefined,
        });
        if (!result.ok) {
          toast(result.error || 'შეცდომა', 'error');
          return;
        }
        if (message.trim()) {
          startConversation(wish.userId, wish.id, message.trim());
        }
        setDoneType('financial');
        setStep('done');
        toast(payment.message, 'success');
        return;
      }

      const result = contributePhysical({
        wishId: wish.id,
        message: message.trim() || undefined,
        deliveryNotes: deliveryNotes.trim() || undefined,
      });
      if (!result.ok) {
        toast(result.error || 'შეცდომა', 'error');
        return;
      }
      if (message.trim()) {
        startConversation(wish.userId, wish.id, message.trim());
      }
      setDoneType('physical');
      setStep('done');
      toast('განზრახვა დადასტურებულია — მეოცნებე დაადასტურებს მიღებას');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'done') {
    return (
      <div className="page">
        <div className="container page-narrow">
          <div className="card success-banner">
            <div className="check">
              <CheckCircle2 size={32} />
            </div>
            <h1>
              {doneType === 'financial'
                ? 'მადლობა მხარდაჭერისთვის!'
                : 'განზრახვა მიღებულია!'}
            </h1>
            <p style={{ color: 'var(--text-2)' }}>
              {doneType === 'financial'
                ? 'ეს არის სიმულირებული გადახდა — რეალური თანხა არ ჩამოგეჭრათ. ინტეგრაცია მზადაა მომავალი გადახდის სისტემისთვის.'
                : 'მიწოდება კოორდინირდება ანონიმური, დაცული პროცესით. მეოცნებე დაადასტურებს საჩუქრის მიღებას პირადი დაფიდან.'}
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center', marginTop: '1rem' }}>
              <Link to={`/wishes/${wish.id}`} className="btn btn-primary">
                სურვილზე დაბრუნება
              </Link>
              <Link to="/explore" className="btn btn-outline">
                სხვა სურვილები
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container page-narrow">
        <h1 className="page-title">სურვილის ასრულება</h1>
        <p className="page-sub">{wish.title}</p>

        <div className="card" style={{ marginBottom: '1rem' }}>
          <p style={{ margin: '0 0 0.5rem', color: 'var(--text-2)' }}>
            ტიპი: {fulfillmentLabel(wish.fulfillmentType as FulfillmentType)}
          </p>
          {(wish.fulfillmentType === 'financial' || wish.fulfillmentType === 'both') && (
            <>
              <ProgressBar collected={wish.collectedAmount} target={wish.targetAmount} />
              <p style={{ margin: '0.75rem 0 0', fontFamily: 'var(--font-en)' }}>
                დარჩენილია: <strong>{formatGEL(remaining)}</strong>
              </p>
            </>
          )}
          {wish.productDetails ? (
            <p style={{ margin: '0.75rem 0 0', color: 'var(--text-2)' }}>
              მოთხოვნილი: {wish.productDetails}
            </p>
          ) : null}
        </div>

        {step === 'choose' && wish.fulfillmentType === 'both' && (
          <div className="option-grid" style={{ gridTemplateColumns: '1fr', marginBottom: '1rem' }}>
            <button type="button" className="option-card" onClick={() => selectMode('physical')}>
              <Gift size={22} color="#D98245" />
              <h3>ფიზიკური საჩუქარი</h3>
              <p>შეიძინე და მიაწოდე ნივთი ანონიმური კოორდინაციით.</p>
            </button>
            <button type="button" className="option-card" onClick={() => selectMode('financial')}>
              <HandCoins size={22} color="#2E6F5E" />
              <h3>ფინანსური დახმარება</h3>
              <p>შეიტანე თანხა ლარებში — სიმულირებული გადახდით.</p>
            </button>
          </div>
        )}

        {step === 'form' && activeMode ? (
          <div className="card form-stack">
            {activeMode === 'financial' ? (
              <>
                <h3 style={{ margin: 0 }}>თანხის არჩევა</h3>
                <div className="amount-pills">
                  {[20, 50, 100, 200].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`amount-pill ${!customAmount && amount === v ? 'selected' : ''}`}
                      onClick={() => {
                        setAmount(v);
                        setCustomAmount('');
                      }}
                    >
                      {v}₾
                    </button>
                  ))}
                </div>
                <div className="form-group">
                  <label htmlFor="custom">სხვა თანხა (₾)</label>
                  <input
                    id="custom"
                    type="number"
                    min={1}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="მაგ. 75"
                  />
                </div>
              </>
            ) : (
              <>
                <h3 style={{ margin: 0 }}>ფიზიკური საჩუქარი</h3>
                <div
                  className="card"
                  style={{ background: 'var(--gold-soft)', borderColor: 'transparent' }}
                >
                  <Shield size={18} color="#C59B38" />
                  <p style={{ margin: '0.5rem 0 0', fontSize: '0.92rem' }}>
                    მისამართი საჯაროდ არ გამოჩნდება. მიწოდება კოორდინირდება დაცული
                    ანონიმური პროცესით. მიღებას დაადასტურებს მეოცნებე.
                  </p>
                </div>
                <div className="form-group">
                  <label htmlFor="delivery">კოორდინაციის შენიშვნა</label>
                  <textarea
                    id="delivery"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="მაგ. მზად ვარ თბილისში საკურიერო სერვისით გასაგზავნად"
                    rows={3}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="msg">ანონიმური შეტყობინება (არასავალდებულო)</label>
              <textarea
                id="msg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder="წაახალისე მეოცნებე..."
              />
            </div>

            <div className="wizard-actions">
              {wish.fulfillmentType === 'both' ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setMode(null);
                    setStep('choose');
                  }}
                >
                  უკან
                </button>
              ) : (
                <Link to={`/wishes/${wish.id}`} className="btn btn-ghost">
                  გაუქმება
                </Link>
              )}
              <button type="button" className="btn btn-primary" onClick={goReview}>
                გადახედვა
              </button>
            </div>
          </div>
        ) : null}

        {step === 'review' && activeMode ? (
          <div className="card form-stack">
            <h3 style={{ margin: 0 }}>დადასტურება</h3>
            <p style={{ margin: 0 }}>
              სურვილი: <strong>{wish.title}</strong>
            </p>
            <p style={{ margin: 0 }}>
              მეთოდი:{' '}
              <strong>
                {activeMode === 'financial' ? 'ფინანსური დახმარება' : 'ფიზიკური საჩუქარი'}
              </strong>
            </p>
            {activeMode === 'financial' ? (
              <p style={{ margin: 0, fontFamily: 'var(--font-en)', fontSize: '1.25rem' }}>
                თანხა: <strong>{formatGEL(effectiveAmount)}</strong>
              </p>
            ) : null}
            {message ? <p style={{ margin: 0 }}>შეტყობინება: {message}</p> : null}
            {activeMode === 'financial' ? (
              <p className="hint" style={{ color: 'var(--text-2)' }}>
                შემდეგი ნაბიჯი არის სიმულირებული გადახდა. რეალური თანხა არ ჩამოგეჭრათ.
              </p>
            ) : null}
            {submitting ? <LoadingSpinner label="მიმდინარეობს..." /> : null}
            <div className="wizard-actions">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={submitting}
                onClick={() => setStep('form')}
              >
                უკან
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={submitting}
                onClick={confirm}
              >
                {activeMode === 'financial' ? 'გადახდის სიმულაცია' : 'დადასტურება'}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
