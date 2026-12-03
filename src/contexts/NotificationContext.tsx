import React, { createContext, useState, useCallback } from 'react';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  isRead: boolean;
}

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  seedNotifications: (items: AppNotification[]) => void;
}

export const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

const INITIAL_DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    title: 'Missing Check-out Alert (Demo)',
    body: 'Worker W-0201 (Karthik Arun) has an open check-in from yesterday.',
    createdAt: '12 min ago',
    isRead: false,
  },
  {
    id: 'n-2',
    title: 'Site Roster Ready (Demo)',
    body: 'Tuas South Yard - Dock 3 Day Shift roster is active.',
    createdAt: '1 hr ago',
    isRead: false,
  },
];

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_DEMO_NOTIFICATIONS
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const seedNotifications = useCallback((items: AppNotification[]) => {
    setNotifications(items);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        drawerOpen,
        setDrawerOpen,
        markAsRead,
        markAllAsRead,
        seedNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
