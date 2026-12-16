import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../context/AppContext';
import { formatDate, fulfillmentLabel } from '../lib/format';

export function CompletedWishes() {
  const { wishes, getUserById } = useApp();
  const completed = [...wishes]
    .filter((w) => w.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.completedAt || b.createdAt).getTime() -
        new Date(a.completedAt || a.createdAt).getTime(),
    );

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">შესრულებული სურვილები</h1>
        <p className="page-sub">
          აქ ჩანს ის მომენტები, როცა უცნობმა სიკეთემ ვიღაცის ოცნება ახდინა.
        </p>

        {completed.length === 0 ? (
          <EmptyState
            title="ჯერ არცერთი სურვილი არ შესრულებულა"
            description="გახდი პირველი, ვინც ვიღაცის სურვილს ახდენს."
            action={
              <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                სურვილების აღმოჩენა
              </Link>
            }
          />
        ) : (
          <div className="wish-grid">
            {completed.map((wish) => {
              const author = getUserById(wish.userId);
              const username = author?.anonymousUsername ?? 'მეოცნებე';
              return (
                <article key={wish.id} className="wish-card">
                  <div className="wish-card-top">
                    <div className="wish-author">
                      <Avatar
                        username={username}
                        seed={author?.avatarSeed ?? 0}
                        size="sm"
                      />
                      <div>
                        <p className="wish-author-name">{username}</p>
                        <p className="wish-meta-line">
                          {formatDate(wish.completedAt || wish.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span className="badge badge-emerald">
                      <Heart size={12} /> შესრულებული
                    </span>
                  </div>
                  <h3 className="wish-card-title">
                    <Link to={`/wishes/${wish.id}`}>{wish.title}</Link>
                  </h3>
                  <div className="wish-card-tags">
                    <span className="badge badge-category">{wish.category}</span>
                    <span className="badge badge-soft">
                      {fulfillmentLabel(wish.fulfillmentType)}
                    </span>
                  </div>
                  {wish.thankYouMessage ? (
                    <p className="wish-card-desc" style={{ fontStyle: 'italic' }}>
                      „{wish.thankYouMessage}“
                    </p>
                  ) : null}
                  <div className="wish-card-footer">
                    <span className="supporters">{wish.supportersCount} მხარდამჭერი</span>
                    <Link to={`/wishes/${wish.id}`} className="btn btn-ghost btn-sm">
                      დეტალები
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
