import { CATEGORIES } from '../data/seed';
import type { WishCategory } from '../types';

interface Props {
  value: WishCategory | 'all';
  onChange: (value: WishCategory | 'all') => void;
}

export function CategoryFilter({ value, onChange }: Props) {
  return (
    <div className="chip-row" role="listbox" aria-label="კატეგორიები">
      <button
        type="button"
        className={`chip ${value === 'all' ? 'chip-active' : ''}`}
        onClick={() => onChange('all')}
      >
        ყველა
      </button>
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          className={`chip ${value === cat ? 'chip-active' : ''}`}
          onClick={() => onChange(cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
