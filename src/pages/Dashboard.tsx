import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Heart,
  LayoutDashboard,
  MessageCircle,
  Package,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { WishCard } from '../components/WishCard';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatGEL, relativeTime, statusLabel } from '../lib/format';

type Tab =
  | 'overview'
  | 'my-wishes'
  | 'fulfilled'
  | 'active'
  | 'completed'
  | 'deliveries'
  | 'messages'
  | 'notifications'
  | 'settings';

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'მიმოხილვა', icon: <LayoutDashboard size={16} /> },
  { id: 'my-wishes', label: 'ჩემი სურვილები', icon: <Sparkles size={16} /> },
  { id: 'fulfilled', label: 'მე შევასრულე', icon: <Heart size={16} /> },
  { id: 'active', label: 'აქტიური', icon: <Sparkles size={16} /> },
  { id: 'completed', label: 'დასრულებული', icon: <CheckCircle2 size={16} /> },
  { id: 'deliveries', label: 'მიწოდებები', icon: <Package size={16} /> },
  { id: 'messages', label: 'მიმოწერა', icon: <MessageCircle size={16} /> },
  { id: 'notifications', label: 'შეტყობინებები', icon: <Bell size={16} /> },
  { id: 'settings', label: 'პარამეტრები', icon: <Settings size={16} /> },
];

export function Dashboard() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const tab = (params.get('tab') as Tab) || 'overview';
  const setTab = (t: Tab) => setParams({ tab: t });

  const {
    currentUser,
    wishes,
    contributions,
    conversations,
    notifications,
    getWishById,
    getUserById,
    updateWish,
    deleteWish,
    cancelWish,
    confirmDelivery,
    updateProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const { toast } = useToast();

  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [username, setUsername] = useState(currentUser?.anonymousUsername || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [password, setPassword] = useState('');
  const [settingsError, setSettingsError] = useState('');

  const myWishes = useMemo(
    () => wishes.filter((w) => w.userId === currentUser?.id),
    [wishes, currentUser],
  );
  const myContributions = useMemo(
    () => contributions.filter((c) => c.userId === currentUser?.id),
    [contributions, currentUser],
  );
  const fulfilledWishIds = new Set(myContributions.map((c) => c.wishId));
  const fulfilledWishes = wishes.filter((w) => fulfilledWishIds.has(w.id));
  const myNotifs = notifications
    .filter((n) => n.userId === currentUser?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const pendingDeliveries = useMemo(() => {
    const myWishIds = new Set(myWishes.map((w) => w.id));
    return contributions.filter(
      (c) =>
        c.type === 'physical' &&
        c.status === 'pending' &&
        myWishIds.has(c.wishId),
    );
  }, [contributions, myWishes]);

  const myConversations = useMemo(
    () =>
      conversations
        .filter((c) => currentUser && c.participantIds.includes(currentUser.id))
        .sort(
          (a, b) =>
            new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
        ),
    [conversations, currentUser],
  );

  const totalContributed = myContributions.reduce((sum, c) => sum + c.amount, 0);

  const openEdit = (id: string) => {
    const w = myWishes.find((x) => x.id === id);
    if (!w) return;
    setEditId(id);
    setEditTitle(w.title);
    setEditDesc(w.description);
  };

  const saveEdit = () => {
    if (!editId) return;
    updateWish(editId, { title: editTitle.trim(), description: editDesc.trim() });
    toast('სურვილი განახლდა');
    setEditId(null);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    deleteWish(deleteId);
    toast('სურვილი წაიშალა');
    setDeleteId(null);
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    const result = updateProfile({
      anonymousUsername: username.trim(),
      city: city.trim() || undefined,
      ...(password ? { password } : {}),
    });
    if (!result.ok) {
      setSettingsError(result.error || 'შეცდომა');
      return;
    }
    setPassword('');
    toast('პარამეტრები შენახულია');
  };

  const handleConfirmDelivery = (contributionId: string) => {
    const result = confirmDelivery(contributionId);
    if (!result.ok) {
      toast(result.error || 'შეცდომა', 'error');
      return;
    }
    toast('მიწოდება დადასტურდა — სურვილი შესრულდა');
  };

  const openNotification = (id: string, link?: string) => {
    markNotificationRead(id);
    if (link) navigate(link);
  };

  const renderWishList = (list: typeof myWishes, manage = false) => {
    if (list.length === 0) {
      return (
        <EmptyState
          title="სია ცარიელია"
          description="აქ ჯერ არაფერია."
          action={
            manage ? (
              <Link to="/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                სურვილის შექმნა
              </Link>
            ) : undefined
          }
        />
      );
    }
    return (
      <div className="list-stack">
        {list.map((wish) => (
          <div key={wish.id} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <Link to={`/wishes/${wish.id}`} style={{ fontWeight: 700 }}>
                  {wish.title}
                </Link>
                <p className="wish-meta-line" style={{ marginTop: '0.25rem' }}>
                  {statusLabel(wish.status)} · {wish.supportersCount} მხარდამჭერი ·{' '}
                  {formatGEL(wish.collectedAmount)} / {formatGEL(wish.targetAmount)}
                </p>
              </div>
              {manage ? (
                <div className="table-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(wish.id)}>
                    რედაქტირება
                  </button>
                  {wish.status === 'active' ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setCancelId(wish.id)}
                    >
                      გაუქმება
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setDeleteId(wish.id)}
                  >
                    <Trash2 size={14} /> წაშლა
                  </button>
                </div>
              ) : (
                <Link to={`/wishes/${wish.id}`} className="btn btn-ghost btn-sm">
                  ნახვა
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">პირადი დაფა</h1>
        <p className="page-sub">გამარჯობა, {currentUser?.anonymousUsername}</p>

        <div className="dash-layout">
          <nav className="dash-nav">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? 'active' : ''}
                onClick={() => setTab(t.id)}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </nav>

          <div className="dash-content">
            {tab === 'overview' && (
              <>
                <div className="dash-stats">
                  <div className="card stat-card">
                    <span className="stat-value">{myWishes.length}</span>
                    <span className="stat-label">გამოქვეყნებული</span>
                  </div>
                  <div className="card stat-card">
                    <span className="stat-value">{fulfilledWishes.length}</span>
                    <span className="stat-label">შესრულებული ჩემგან</span>
                  </div>
                  <div className="card stat-card">
                    <span className="stat-value">{totalContributed}</span>
                    <span className="stat-label">შეტანილი ₾</span>
                  </div>
                  <div className="card stat-card">
                    <span className="stat-value">
                      {myWishes.filter((w) => w.status === 'active').length}
                    </span>
                    <span className="stat-label">აქტიური</span>
                  </div>
                </div>
                {pendingDeliveries.length > 0 ? (
                  <div className="card">
                    <h3 style={{ marginTop: 0 }}>მოლოდინში მყოფი მიწოდებები</h3>
                    <p style={{ color: 'var(--text-2)', marginTop: 0 }}>
                      დაადასტურე საჩუქრის მიღება, რომ სურვილი დასრულდეს.
                    </p>
                    <div className="list-stack">
                      {pendingDeliveries.slice(0, 3).map((c) => {
                        const w = getWishById(c.wishId);
                        return (
                          <div key={c.id} className="list-item">
                            <div>
                              <strong>{w?.title ?? 'სურვილი'}</strong>
                              <p className="wish-meta-line" style={{ marginTop: '0.25rem' }}>
                                {c.deliveryNotes || 'ანონიმური ფიზიკური საჩუქარი'}
                              </p>
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleConfirmDelivery(c.id)}
                            >
                              მიღების დადასტურება
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ marginTop: '0.75rem' }}
                      onClick={() => setTab('deliveries')}
                    >
                      ყველას ნახვა
                    </button>
                  </div>
                ) : null}

                <div className="card">
                  <h3 style={{ marginTop: 0 }}>ბოლო აქტივობა</h3>
                  {myNotifs.slice(0, 5).length === 0 ? (
                    <p style={{ color: 'var(--text-2)' }}>აქტივობა ჯერ არ არის.</p>
                  ) : (
                    <div className="list-stack">
                      {myNotifs.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          className="list-item"
                          style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                          onClick={() => openNotification(n.id, n.link)}
                        >
                          <div>
                            <strong>{n.title}</strong>
                            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-2)' }}>{n.body}</p>
                          </div>
                          <span className="wish-meta-line">{formatDateTime(n.createdAt)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'my-wishes' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0 }}>ჩემი სურვილები</h3>
                  <Link to="/create" className="btn btn-primary btn-sm">
                    ახალი
                  </Link>
                </div>
                {renderWishList(myWishes, true)}
              </div>
            )}

            {tab === 'fulfilled' && (
              <div>
                <h3>სურვილები, რომლებიც შევასრულე</h3>
                {fulfilledWishes.length === 0 ? (
                  <EmptyState
                    title="ჯერ არ შეგისრულებია სურვილი"
                    action={
                      <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        აღმოჩენა
                      </Link>
                    }
                  />
                ) : (
                  <div className="wish-grid">
                    {fulfilledWishes.map((w) => (
                      <WishCard key={w.id} wish={w} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'active' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>აქტიური სურვილები</h3>
                {renderWishList(
                  myWishes.filter((w) => w.status === 'active'),
                  true,
                )}
              </div>
            )}

            {tab === 'completed' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>დასრულებული სურვილები</h3>
                {renderWishList(myWishes.filter((w) => w.status === 'completed'))}
              </div>
            )}

            {tab === 'deliveries' && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>მიწოდების დადასტურება</h3>
                <p style={{ color: 'var(--text-2)' }}>
                  მხოლოდ შენ შეგიძლია დაადასტურო ფიზიკური საჩუქრის მიღება. მისამართი
                  საჯაროდ არ ჩანს.
                </p>
                {pendingDeliveries.length === 0 ? (
                  <EmptyState title="მოლოდინში მიწოდება არ არის" />
                ) : (
                  <div className="list-stack">
                    {pendingDeliveries.map((c) => {
                      const w = getWishById(c.wishId);
                      const maker = getUserById(c.userId);
                      return (
                        <div key={c.id} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                            <div>
                              <Link to={`/wishes/${c.wishId}`} style={{ fontWeight: 700 }}>
                                {w?.title ?? 'სურვილი'}
                              </Link>
                              <p className="wish-meta-line" style={{ marginTop: '0.25rem' }}>
                                შემსრულებელი: {maker?.anonymousUsername ?? 'ანონიმი'} ·{' '}
                                {formatDateTime(c.createdAt)}
                              </p>
                              {c.deliveryNotes ? (
                                <p style={{ margin: '0.5rem 0 0' }}>{c.deliveryNotes}</p>
                              ) : null}
                              {c.message ? (
                                <p style={{ margin: '0.35rem 0 0', fontStyle: 'italic', color: 'var(--text-2)' }}>
                                  „{c.message}“
                                </p>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleConfirmDelivery(c.id)}
                            >
                              მიღების დადასტურება
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'messages' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0 }}>მიმოწერა</h3>
                  <Link to="/messages" className="btn btn-primary btn-sm">
                    სრული ჩატი
                  </Link>
                </div>
                {myConversations.length === 0 ? (
                  <EmptyState title="საუბრები ჯერ არ არის" />
                ) : (
                  <div className="list-stack">
                    {myConversations.map((c) => {
                      const otherId = c.participantIds.find((pid) => pid !== currentUser?.id);
                      const peer = otherId ? getUserById(otherId) : undefined;
                      return (
                        <Link
                          key={c.id}
                          to={`/messages?c=${c.id}`}
                          className="list-item"
                          style={{ textDecoration: 'none' }}
                        >
                          <div>
                            <strong>{peer?.anonymousUsername ?? 'ანონიმი'}</strong>
                            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-2)' }}>
                              {c.lastMessagePreview}
                            </p>
                          </div>
                          <span className="wish-meta-line">{relativeTime(c.lastMessageAt)}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'notifications' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0 }}>შეტყობინებები</h3>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      markAllNotificationsRead();
                      toast('ყველა წაკითხულად მოინიშნა');
                    }}
                  >
                    ყველას წაკითხვა
                  </button>
                </div>
                {myNotifs.length === 0 ? (
                  <EmptyState title="შეტყობინებები არ არის" />
                ) : (
                  <div className="list-stack">
                    {myNotifs.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        className="list-item"
                        style={{
                          width: '100%',
                          cursor: 'pointer',
                          background: n.read ? 'var(--white)' : 'var(--crimson-soft)',
                          textAlign: 'left',
                        }}
                        onClick={() => openNotification(n.id, n.link)}
                      >
                        <div>
                          <strong>{n.title}</strong>
                          <p style={{ margin: '0.25rem 0 0' }}>{n.body}</p>
                          <span className="wish-meta-line">{formatDateTime(n.createdAt)}</span>
                        </div>
                        {!n.read ? <span className="badge badge-crimson">ახალი</span> : null}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <form className="card form-stack" onSubmit={saveSettings}>
                <h3 style={{ marginTop: 0 }}>ანგარიშის პარამეტრები</h3>
                <div className="form-group">
                  <label htmlFor="uname">ანონიმური სახელი</label>
                  <input
                    id="uname"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="city">ქალაქი</label>
                  <input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>ელფოსტა</label>
                  <input value={currentUser?.email || ''} disabled />
                  <span className="hint">ელფოსტა საჯაროდ არასოდეს ჩანს.</span>
                </div>
                <div className="form-group">
                  <label htmlFor="pwd">ახალი პაროლი</label>
                  <input
                    id="pwd"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="დატოვე ცარიელი თუ არ ცვლი"
                  />
                </div>
                {settingsError ? <span className="error">{settingsError}</span> : null}
                <button type="submit" className="btn btn-primary">
                  შენახვა
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={!!editId}
        onClose={() => setEditId(null)}
        title="სურვილის რედაქტირება"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setEditId(null)}>
              გაუქმება
            </button>
            <button type="button" className="btn btn-primary" onClick={saveEdit}>
              შენახვა
            </button>
          </>
        }
      >
        <div className="form-stack">
          <div className="form-group">
            <label htmlFor="et">სათაური</label>
            <input id="et" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="ed">აღწერა</label>
            <textarea id="ed" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={5} />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="სურვილის წაშლა"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDeleteId(null)}>
              გაუქმება
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmDelete}>
              წაშლა
            </button>
          </>
        }
      >
        <p>დარწმუნებული ხარ? ეს მოქმედება შეუქცევადია.</p>
      </Modal>

      <Modal
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        title="სურვილის გაუქმება"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setCancelId(null)}>
              უკან
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!cancelId) return;
                cancelWish(cancelId);
                toast('სურვილი გაუქმდა');
                setCancelId(null);
              }}
            >
              გაუქმება
            </button>
          </>
        }
      >
        <p>აქტიური სურვილი გაუქმდება და აღარ გამოჩნდება აღმოჩენაში.</p>
      </Modal>
    </div>
  );
}
