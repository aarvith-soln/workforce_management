import React from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useTranslation } from '../../i18n';

export const NotificationDrawer: React.FC = () => {
  const { notifications, drawerOpen, setDrawerOpen, markAsRead, markAllAsRead } =
    useNotifications();
  const { t } = useTranslation();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-navy-950/30"
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className="relative z-50 flex h-full w-full max-w-sm flex-col border-l border-slate-200 bg-white shadow-xl"
        aria-label="Notification panel"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-navy-900" />
            <h2 className="text-sm font-semibold text-navy-900">{t.common.notifications}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-brand-blue hover:bg-blue-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              {t.common.markAllRead}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close notifications"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">{t.common.noData}</p>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => markAsRead(item.id)}
                className={`block w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                  item.isRead ? 'bg-white' : 'bg-blue-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-navy-900">{item.title}</span>
                  {!item.isRead && <span className="h-2 w-2 rounded-full bg-brand-blue" />}
                </div>
                <p className="mt-1 text-xs text-slate-600">{item.body}</p>
                <span className="mt-1 block text-[11px] text-slate-400">{item.createdAt}</span>
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
