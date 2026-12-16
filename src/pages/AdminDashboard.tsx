import { useState } from 'react';
import {
  Check,
  Ban,
  Trash2,
  ShieldAlert,
  Users,
  Sparkles,
  Heart,
  Clock,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatDate, statusLabel } from '../lib/format';
import type { WishStatus } from '../types';

export function AdminDashboard() {
  const { users, wishes, contributions, moderateWish, deleteWish } = useApp();
  const { toast } = useToast();
  const [removeId, setRemoveId] = useState<string | null>(null);

  const pending = wishes.filter((w) => w.status === 'pending');
  const reported = wishes.filter((w) => w.reportCount > 0);
  const completed = wishes.filter((w) => w.status === 'completed');

  const setStatus = (id: string, status: WishStatus) => {
    moderateWish(id, status);
    toast(`სტატუსი განახლდა: ${statusLabel(status)}`);
  };

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">ადმინისტრატორის დაფა</h1>
        <p className="page-sub">მომხმარებლებისა და სურვილების მოდერაცია.</p>

        <div className="dash-stats" style={{ marginBottom: '1.5rem' }}>
          <div className="card stat-card">
            <Users size={18} color="#9E2A47" />
            <span className="stat-value">{users.length}</span>
            <span className="stat-label">მომხმარებელი</span>
          </div>
          <div className="card stat-card">
            <Sparkles size={18} color="#D98245" />
            <span className="stat-value">{wishes.length}</span>
            <span className="stat-label">სურვილები</span>
          </div>
          <div className="card stat-card">
            <Heart size={18} color="#2E6F5E" />
            <span className="stat-value">{completed.length}</span>
            <span className="stat-label">შესრულებული</span>
          </div>
          <div className="card stat-card">
            <Clock size={18} color="#C59B38" />
            <span className="stat-value">{pending.length}</span>
            <span className="stat-label">მოლოდინში</span>
          </div>
          <div className="card stat-card">
            <ShieldAlert size={18} color="#9E2A47" />
            <span className="stat-value">{reported.length}</span>
            <span className="stat-label">რეპორტები</span>
          </div>
          <div className="card stat-card">
            <span className="stat-value">{contributions.length}</span>
            <span className="stat-label">მხარდაჭერები</span>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '1.25rem', overflowX: 'auto' }}>
          <h3 style={{ marginTop: 0 }}>მომხმარებლები</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ანონიმური სახელი</th>
                <th>როლი</th>
                <th>ქალაქი</th>
                <th>რეგისტრაცია</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.anonymousUsername}</td>
                  <td>{u.role === 'admin' ? 'ადმინი' : 'მომხმარებელი'}</td>
                  <td>{u.city || '—'}</td>
                  <td>{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint" style={{ marginTop: '0.75rem' }}>
            ელფოსტები ადმინ დაფაზეც არ ჩანს საჯარო პრინციპის დასაცავად დემოში.
          </p>
        </div>

        <div className="card" style={{ marginBottom: '1.25rem', overflowX: 'auto' }}>
          <h3 style={{ marginTop: 0 }}>სურვილების მოდერაცია</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>სათაური</th>
                <th>სტატუსი</th>
                <th>რეპორტი</th>
                <th>თარიღი</th>
                <th>მოქმედებები</th>
              </tr>
            </thead>
            <tbody>
              {wishes.map((w) => (
                <tr key={w.id}>
                  <td>{w.title}</td>
                  <td>{statusLabel(w.status)}</td>
                  <td>{w.reportCount}</td>
                  <td>{formatDate(w.createdAt)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        title="დამტკიცება"
                        onClick={() => setStatus(w.id, 'active')}
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        title="უარყოფა"
                        onClick={() => setStatus(w.id, 'rejected')}
                      >
                        <Ban size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        title="შეჩერება"
                        onClick={() => setStatus(w.id, 'suspended')}
                      >
                        შეჩერება
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        title="წაშლა"
                        onClick={() => setRemoveId(w.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ overflowX: 'auto' }}>
          <h3 style={{ marginTop: 0 }}>რეპორტირებული სურვილები</h3>
          {reported.length === 0 ? (
            <p style={{ color: 'var(--text-2)' }}>რეპორტები არ არის.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>სათაური</th>
                  <th>რაოდენობა</th>
                  <th>სტატუსი</th>
                </tr>
              </thead>
              <tbody>
                {reported.map((w) => (
                  <tr key={w.id}>
                    <td>{w.title}</td>
                    <td>{w.reportCount}</td>
                    <td>{statusLabel(w.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        open={!!removeId}
        onClose={() => setRemoveId(null)}
        title="სურვილის წაშლა"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setRemoveId(null)}>
              გაუქმება
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (removeId) deleteWish(removeId);
                toast('სურვილი წაიშალა');
                setRemoveId(null);
              }}
            >
              წაშლა
            </button>
          </>
        }
      >
        <p>ეს სურვილი სამუდამოდ წაიშლება მოდერაციის გადაწყვეტილებით.</p>
      </Modal>
    </div>
  );
}
