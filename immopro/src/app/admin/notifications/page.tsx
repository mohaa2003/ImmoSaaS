'use client';
import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, Loader2 } from 'lucide-react';
import AdminPagination from '@/components/admin/AdminPagination';

interface Notification {
  id: string;
  titleFr: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  useEffect(() => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(d => { setNotifications(d.notifications || []); setLoading(false); });
  }, []);

  const markRead = async (id: string) => {
    await fetch(`/api/notifications/${id}`, { method: 'PATCH' });
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    await fetch('/api/notifications/all', { method: 'PATCH' });
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">{notifications.filter(n => !n.isRead).length} non lues</p>
        </div>
        <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm">
          <CheckCheck className="w-4 h-4" /> Tout marquer lu
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
      ) : (
        <div className="space-y-2">
          {notifications.slice((page - 1) * pageSize, page * pageSize).map(n => (
            <div key={n.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${n.isRead ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-100'}`}>
              <div className={`p-2 rounded-lg flex-shrink-0 ${n.isRead ? 'bg-gray-100' : 'bg-blue-100'}`}>
                <Bell className={`w-4 h-4 ${n.isRead ? 'text-gray-500' : 'text-blue-600'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm">{n.titleFr}</p>
                <p className="text-gray-500 text-sm mt-0.5">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              {!n.isRead && (
                <button onClick={() => markRead(n.id)} className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-500 flex-shrink-0">
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="text-center py-12 text-gray-400">Aucune notification</div>
          )}
        </div>
      )}
      <AdminPagination
        page={Math.min(page, Math.max(1, Math.ceil(notifications.length / pageSize)))}
        totalPages={Math.max(1, Math.ceil(notifications.length / pageSize))}
        totalItems={notifications.length}
        onPageChange={setPage}
      />
    </div>
  );
}
