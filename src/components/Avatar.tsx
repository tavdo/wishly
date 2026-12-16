import { avatarColors, avatarInitials } from '../lib/avatars';

interface Props {
  username: string;
  seed: number;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ username, seed, size = 'md' }: Props) {
  const { bg, fg } = avatarColors(seed);
  return (
    <div
      className={`avatar avatar-${size}`}
      style={{ background: bg, color: fg }}
      aria-hidden
    >
      {avatarInitials(username)}
    </div>
  );
}
