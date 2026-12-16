import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../lib/format';

export function Messages() {
  const {
    currentUser,
    conversations,
    messages,
    getUserById,
    getWishById,
    sendMessage,
    markMessagesRead,
  } = useApp();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('c');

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

  const activeId = selectedId || myConversations[0]?.id || null;
  const [draft, setDraft] = useState('');

  const activeMessages = useMemo(
    () =>
      messages
        .filter((m) => m.conversationId === activeId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [messages, activeId],
  );

  useEffect(() => {
    if (activeId) markMessagesRead(activeId);
  }, [activeId, markMessagesRead, activeMessages.length]);

  const otherParticipant = (participantIds: [string, string]) => {
    const otherId = participantIds.find((id) => id !== currentUser?.id);
    return otherId ? getUserById(otherId) : undefined;
  };

  const unreadCount = (conversationId: string) =>
    messages.filter(
      (m) =>
        m.conversationId === conversationId &&
        !m.read &&
        m.senderId !== currentUser?.id,
    ).length;

  const onSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    sendMessage(activeId, draft);
    setDraft('');
  };

  if (myConversations.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <h1 className="page-title">შეტყობინებები</h1>
          <EmptyState
            title="საუბრები ჯერ არ არის"
            description="სურვილის გვერდიდან შეგიძლია დაიწყო ანონიმური საუბარი."
          />
        </div>
      </div>
    );
  }

  const activeConv = myConversations.find((c) => c.id === activeId);
  const other = activeConv ? otherParticipant(activeConv.participantIds) : undefined;
  const wish = activeConv?.wishId ? getWishById(activeConv.wishId) : undefined;

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">ანონიმური შეტყობინებები</h1>
        <p className="page-sub">რეალური სახელები და კონტაქტები არასოდეს ჩანს.</p>

        <div className="messages-layout">
          <div className="conv-list">
            {myConversations.map((c) => {
              const peer = otherParticipant(c.participantIds);
              const unread = unreadCount(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`conv-item ${c.id === activeId ? 'active' : ''} ${unread ? 'unread' : ''}`}
                  onClick={() => setParams({ c: c.id })}
                >
                  <span className="conv-name">
                    {peer?.anonymousUsername ?? 'ანონიმი'}
                    {unread > 0 ? ` (${unread})` : ''}
                  </span>
                  <span className="conv-preview">{c.lastMessagePreview}</span>
                </button>
              );
            })}
          </div>

          <div className="chat-panel">
            <div className="chat-header">
              {other?.anonymousUsername ?? 'საუბარი'}
              {wish ? (
                <span style={{ fontWeight: 400, color: 'var(--text-2)' }}>
                  {' '}
                  · {wish.title}
                </span>
              ) : null}
            </div>
            <div className="chat-messages">
              {activeMessages.map((m) => {
                const mine = m.senderId === currentUser?.id;
                return (
                  <div
                    key={m.id}
                    className={`bubble ${mine ? 'bubble-mine' : 'bubble-theirs'}`}
                  >
                    {m.content}
                    <span className="bubble-time">{formatDateTime(m.createdAt)}</span>
                  </div>
                );
              })}
            </div>
            <form className="chat-compose" onSubmit={onSend}>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="დაწერე შეტყობინება..."
              />
              <button type="submit" className="btn btn-primary btn-sm" aria-label="გაგზავნა">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
