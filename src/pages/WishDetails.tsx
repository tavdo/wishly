import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Flag, Heart, MessageCircle, MapPin } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { ProgressBar } from '../components/ProgressBar';
import { WishCard } from '../components/WishCard';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatDateTime, fulfillmentLabel, statusLabel } from '../lib/format';

export function WishDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    wishes,
    contributions,
    getWishById,
    getUserById,
    encouragements,
    currentUser,
    addEncouragement,
    reportWish,
    confirmDelivery,
    startConversation,
  } = useApp();
  const { toast } = useToast();
  const [message, setMessage] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  const wish = id ? getWishById(id) : undefined;
  const author = wish ? getUserById(wish.userId) : undefined;
  const username = author?.anonymousUsername ?? 'მეოცნებე';
  const wishEnc = wish ? encouragements.filter((e) => e.wishId === wish.id) : [];
  const similar = wish
    ? wishes
        .filter(
          (w) =>
            w.id !== wish.id &&
            w.status === 'active' &&
            w.category === wish.category,
        )
        .slice(0, 3)
    : [];
  const pendingDeliveries = wish
    ? contributions.filter(
        (c) =>
          c.wishId === wish.id &&
          c.type === 'physical' &&
          c.status === 'pending',
      )
    : [];
  const isOwner = !!(currentUser && wish && currentUser.id === wish.userId);

  if (!wish) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="სურვილი ვერ მოიძებნა"
            description="შესაძლოა წაშლილია ან ბმული არასწორია."
            action={
              <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                უკან სურვილებთან
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const handleEncourage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast('გთხოვთ შეხვიდეთ სისტემაში', 'info');
      navigate('/login', { state: { from: `/wishes/${wish.id}` } });
      return;
    }
    if (!message.trim()) return;
    addEncouragement(wish.id, message);
    setMessage('');
    toast('შეტყობინება დაემატა');
  };

  const handleMessage = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: `/wishes/${wish.id}` } });
      return;
    }
    if (currentUser.id === wish.userId) {
      toast('საკუთარ თავთან საუბარი შეუძლებელია', 'info');
      return;
    }
    const convId = startConversation(
      wish.userId,
      wish.id,
      `გამარჯობა! შენი სურვილის შესახებ მინდა ვისაუბრო: „${wish.title}“`,
    );
    navigate(`/messages?c=${convId}`);
  };

  const handleReport = () => {
    reportWish(wish.id);
    setReportOpen(false);
    toast('სურვილი მოინიშნა მოდერაციისთვის', 'info');
  };

  const handleConfirmDelivery = (contributionId: string) => {
    const result = confirmDelivery(contributionId);
    if (!result.ok) {
      toast(result.error || 'შეცდომა', 'error');
      return;
    }
    toast('მიწოდება დადასტურდა — სურვილი შესრულდა');
  };

  return (
    <div className="page">
      <div className="container detail-layout">
        <div className="detail-main">
          <div className="card">
            <div className="wish-card-top" style={{ marginBottom: '1rem' }}>
              <div className="wish-author">
                <Avatar username={username} seed={author?.avatarSeed ?? 0} size="md" />
                <div>
                  <p className="wish-author-name">{username}</p>
                  <p className="wish-meta-line">
                    {formatDate(wish.createdAt)}
                    {wish.showCity && wish.city ? (
                      <>
                        {' · '}
                        <MapPin size={12} className="inline-icon" /> {wish.city}
                      </>
                    ) : null}
                  </p>
                </div>
              </div>
              <div className="wish-card-tags">
                <span className="badge badge-category">{wish.category}</span>
                <span className="badge badge-soft">{statusLabel(wish.status)}</span>
              </div>
            </div>

            <h1 className="page-title" style={{ marginBottom: '0.75rem' }}>
              {wish.title}
            </h1>
            <p style={{ marginTop: 0, whiteSpace: 'pre-wrap' }}>{wish.description}</p>

            {wish.imageUrl ? (
              <img src={wish.imageUrl} alt="" className="detail-image" />
            ) : null}

            {wish.productDetails ? (
              <div style={{ marginTop: '1rem' }}>
                <strong>პროდუქტის დეტალები:</strong>
                <p style={{ margin: '0.35rem 0 0', color: 'var(--text-2)' }}>
                  {wish.productDetails}
                </p>
              </div>
            ) : null}

            {wish.notes ? (
              <div style={{ marginTop: '1rem' }}>
                <strong>დამატებითი შენიშვნა:</strong>
                <p style={{ margin: '0.35rem 0 0', color: 'var(--text-2)' }}>{wish.notes}</p>
              </div>
            ) : null}

            {wish.thankYouMessage ? (
              <div
                className="card"
                style={{
                  marginTop: '1.25rem',
                  background: 'var(--emerald-soft)',
                  borderColor: 'transparent',
                }}
              >
                <strong>მადლობის სიტყვა</strong>
                <p style={{ margin: '0.5rem 0 0' }}>„{wish.thankYouMessage}“</p>
              </div>
            ) : null}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>წახალისების შეტყობინებები</h2>
            <div className="list-stack" style={{ marginBottom: '1rem' }}>
              {wishEnc.length === 0 ? (
                <p style={{ color: 'var(--text-2)', margin: 0 }}>
                  ჯერ არავის დაუწერია. იყავი პირველი!
                </p>
              ) : (
                wishEnc.map((enc) => {
                  const u = getUserById(enc.userId);
                  return (
                    <div key={enc.id} className="list-item">
                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <Avatar
                          username={u?.anonymousUsername ?? '?'}
                          seed={u?.avatarSeed ?? 0}
                          size="sm"
                        />
                        <div>
                          <strong>{u?.anonymousUsername}</strong>
                          <p style={{ margin: '0.25rem 0 0' }}>{enc.message}</p>
                          <span className="wish-meta-line">
                            {formatDateTime(enc.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form className="form-stack" onSubmit={handleEncourage}>
              <div className="form-group">
                <label htmlFor="enc">ანონიმური წახალისება</label>
                <textarea
                  id="enc"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="დაწერე რამდენიმე სიტყვა მხარდაჭერისთვის..."
                  rows={3}
                />
              </div>
              <button type="submit" className="btn btn-outline">
                გაგზავნა
              </button>
            </form>
          </div>

          {similar.length > 0 ? (
            <div>
              <h2 style={{ fontSize: '1.2rem' }}>მსგავსი სურვილები</h2>
              <div className="wish-grid">
                {similar.map((w) => (
                  <WishCard key={w.id} wish={w} compact />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="detail-side">
          <div className="card">
            <p style={{ margin: '0 0 0.5rem', color: 'var(--text-2)' }}>შესრულების ტიპი</p>
            <p style={{ margin: '0 0 1rem', fontWeight: 700 }}>
              {fulfillmentLabel(wish.fulfillmentType)}
            </p>

            {(wish.fulfillmentType === 'financial' || wish.fulfillmentType === 'both') && (
              <ProgressBar collected={wish.collectedAmount} target={wish.targetAmount} />
            )}

            <p style={{ margin: '1rem 0', color: 'var(--text-2)' }}>
              {wish.supportersCount} მხარდამჭერი
            </p>

            {wish.status === 'active' && !isOwner ? (
              <Link
                to={`/fulfill/${wish.id}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginBottom: '0.75rem' }}
              >
                <Heart size={18} /> ამ სურვილის ასრულება
              </Link>
            ) : null}

            {isOwner && pendingDeliveries.length > 0 ? (
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>მოლოდინში მიწოდება</p>
                <div className="list-stack">
                  {pendingDeliveries.map((c) => {
                    const maker = getUserById(c.userId);
                    return (
                      <div key={c.id} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>
                          {maker?.anonymousUsername ?? 'ანონიმი'}
                          {c.deliveryNotes ? ` · ${c.deliveryNotes}` : ''}
                        </p>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ marginTop: '0.5rem' }}
                          onClick={() => handleConfirmDelivery(c.id)}
                        >
                          მიღების დადასტურება
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {!isOwner ? (
              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%', marginBottom: '0.5rem' }}
                onClick={handleMessage}
              >
                <MessageCircle size={16} /> ანონიმური შეტყობინება
              </button>
            ) : (
              <Link
                to="/dashboard?tab=deliveries"
                className="btn btn-outline"
                style={{ width: '100%', marginBottom: '0.5rem' }}
              >
                მიწოდებების დაფა
              </Link>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              style={{ width: '100%' }}
              onClick={() => setReportOpen(true)}
            >
              <Flag size={16} /> შეტყობინება მოდერაციაზე
            </button>
          </div>
        </aside>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="სურვილის რეპორტი"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setReportOpen(false)}>
              გაუქმება
            </button>
            <button type="button" className="btn btn-primary" onClick={handleReport}>
              რეპორტი
            </button>
          </>
        }
      >
        <p>
          დარწმუნებული ხარ, რომ ეს სურვილი შეუსაბამოა ან არღვევს წესებს? რეპორტი
          გადაეცემა მოდერაციას.
        </p>
      </Modal>
    </div>
  );
}
