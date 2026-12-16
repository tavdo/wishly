import { Link } from 'react-router-dom';
import { Heart, MapPin, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate, fulfillmentLabel } from '../lib/format';
import type { Wish } from '../types';
import { Avatar } from './Avatar';
import { ProgressBar } from './ProgressBar';

interface Props {
  wish: Wish;
  compact?: boolean;
}

export function WishCard({ wish, compact = false }: Props) {
  const { getUserById } = useApp();
  const author = getUserById(wish.userId);
  const username = author?.anonymousUsername ?? 'მეოცნებე';
  const seed = author?.avatarSeed ?? 0;

  return (
    <article className={`wish-card ${compact ? 'wish-card-compact' : ''}`}>
      <div className="wish-card-top">
        <div className="wish-author">
          <Avatar username={username} seed={seed} size="sm" />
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
        <span className="badge badge-category">{wish.category}</span>
      </div>

      <h3 className="wish-card-title">
        <Link to={`/wishes/${wish.id}`}>{wish.title}</Link>
      </h3>
      <p className="wish-card-desc">
        {wish.description.length > 140
          ? `${wish.description.slice(0, 140)}…`
          : wish.description}
      </p>

      <div className="wish-card-tags">
        <span className="badge badge-soft">{fulfillmentLabel(wish.fulfillmentType)}</span>
        {wish.status === 'completed' ? (
          <span className="badge badge-emerald">შესრულებული</span>
        ) : null}
      </div>

      {(wish.fulfillmentType === 'financial' || wish.fulfillmentType === 'both') && (
        <ProgressBar collected={wish.collectedAmount} target={wish.targetAmount} />
      )}

      <div className="wish-card-footer">
        <span className="supporters">
          <Users size={14} /> {wish.supportersCount} მხარდამჭერი
        </span>
        <div className="wish-card-actions">
          <Link to={`/wishes/${wish.id}`} className="btn btn-ghost btn-sm">
            დეტალები
          </Link>
          {wish.status === 'active' ? (
            <Link to={`/fulfill/${wish.id}`} className="btn btn-primary btn-sm">
              <Heart size={14} /> ასრულება
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
