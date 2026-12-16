import { useMemo, useState } from 'react';
import { CategoryFilter } from '../components/CategoryFilter';
import { EmptyState } from '../components/EmptyState';
import { SearchBar } from '../components/SearchBar';
import { WishCard } from '../components/WishCard';
import { useApp } from '../context/AppContext';
import type { FulfillmentType, SortOption, WishCategory } from '../types';
import { progressPercent } from '../lib/format';

export function Explore() {
  const { wishes } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<WishCategory | 'all'>('all');
  const [fulfillment, setFulfillment] = useState<FulfillmentType | 'all'>('all');
  const [sort, setSort] = useState<SortOption>('newest');

  const filtered = useMemo(() => {
    let list = wishes.filter((w) => w.status === 'active');

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q),
      );
    }
    if (category !== 'all') list = list.filter((w) => w.category === category);
    if (fulfillment !== 'all') {
      list = list.filter((w) => w.fulfillmentType === fulfillment);
    }

    list = [...list].sort((a, b) => {
      if (sort === 'most_supported') return b.supportersCount - a.supportersCount;
      if (sort === 'closest') {
        return (
          progressPercent(b.collectedAmount, b.targetAmount) -
          progressPercent(a.collectedAmount, a.targetAmount)
        );
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }, [wishes, search, category, fulfillment, sort]);

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">სურვილების აღმოჩენა</h1>
        <p className="page-sub">
          იპოვე სურვილი, რომელსაც შეგიძლია დაეხმარო — ანონიმურად და გულით.
        </p>

        <div className="filters-bar">
          <SearchBar value={search} onChange={setSearch} />
          <CategoryFilter value={category} onChange={setCategory} />
          <div className="filters-row">
            <select
              value={fulfillment}
              onChange={(e) => setFulfillment(e.target.value as FulfillmentType | 'all')}
              aria-label="შესრულების ტიპი"
            >
              <option value="all">ყველა ტიპი</option>
              <option value="physical">ფიზიკური საჩუქარი</option>
              <option value="financial">ფინანსური დახმარება</option>
              <option value="both">ორივე</option>
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="დალაგება"
            >
              <option value="newest">უახლესი</option>
              <option value="most_supported">ყველაზე მხარდაჭერილი</option>
              <option value="closest">დასრულებასთან ახლოს</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="სურვილი ვერ მოიძებნა"
            description="შეცვალე ფილტრები ან მოძებნე სხვა სიტყვით."
          />
        ) : (
          <div className="wish-grid">
            {filtered.map((wish) => (
              <WishCard key={wish.id} wish={wish} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
