import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, X, Check, AlertTriangle, Lightbulb,
  ShieldCheck, Sparkles, Trash2
} from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'alert' | 'insight' | 'system';
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'Anomaly Detected',
    description: 'Unusual $85 dining charge at Le Petit Bistro — 40% above your average.',
    type: 'alert',
    time: '2 min ago',
    read: false,
  },
  {
    id: 'n2',
    title: 'Investment Opportunity',
    description: 'Your surplus is 12% higher. Consider allocating $1,200 to your index fund.',
    type: 'insight',
    time: '15 min ago',
    read: false,
  },
  {
    id: 'n3',
    title: 'Budget Warning',
    description: 'Dining budget is at 85% — $120 remaining for the month.',
    type: 'alert',
    time: '1 hour ago',
    read: false,
  },
  {
    id: 'n4',
    title: 'Security Update',
    description: 'Two-factor authentication has been enabled for your account.',
    type: 'system',
    time: '3 hours ago',
    read: true,
  },
  {
    id: 'n5',
    title: 'Savings Milestone',
    description: 'Congratulations! You\'ve saved $5,700 this month — a personal best.',
    type: 'insight',
    time: '1 day ago',
    read: true,
  },
  {
    id: 'n6',
    title: 'Account Synced',
    description: 'Chase Sapphire Reserve card transactions have been synced successfully.',
    type: 'system',
    time: '2 days ago',
    read: true,
  },
];

const typeConfig = {
  alert: {
    icon: <AlertTriangle size={16} />,
    bg: 'bg-accent-rose/10',
    text: 'text-accent-rose',
    border: 'border-accent-rose/20',
    dot: 'bg-accent-rose',
  },
  insight: {
    icon: <Lightbulb size={16} />,
    bg: 'bg-accent-emerald/10',
    text: 'text-accent-emerald',
    border: 'border-accent-emerald/20',
    dot: 'bg-accent-emerald',
  },
  system: {
    icon: <ShieldCheck size={16} />,
    bg: 'bg-accent/10',
    text: 'text-accent-glow',
    border: 'border-accent/20',
    dot: 'bg-accent',
  },
};

// Bell button with badge
export const NotificationBell: React.FC<{ onClick: () => void; unreadCount: number }> = ({ onClick, unreadCount }) => (
  <button
    onClick={onClick}
    className="relative p-2.5 rounded-xl border border-border bg-bg-card/80 hover:bg-bg-hover hover:border-border-subtle transition-all group"
    aria-label="Notifications"
    id="notification-bell"
  >
    <Bell size={18} className="text-text-secondary group-hover:text-text-primary transition-colors" />
    {unreadCount > 0 && (
      <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-rose rounded-full flex items-center justify-center text-[10px] font-inter font-bold text-white notification-badge">
        {unreadCount}
      </span>
    )}
  </button>
);

// Notification panel
interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
}) => {
  const groups = {
    alert: notifications.filter(n => n.type === 'alert'),
    insight: notifications.filter(n => n.type === 'insight'),
    system: notifications.filter(n => n.type === 'system'),
  };

  const groupLabels = {
    alert: 'Alerts',
    insight: 'AI Insights',
    system: 'System',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90]"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 h-screen w-full max-w-md bg-bg-card/95 backdrop-blur-xl border-l border-border z-[91] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} className="text-accent-glow" />
                <h2 className="font-manrope text-lg font-bold text-text-primary">Notifications</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={onMarkAllRead}
                  className="text-xs font-inter font-medium text-accent hover:text-accent-glow transition-colors px-3 py-1.5 rounded-lg hover:bg-accent/10"
                >
                  Mark all read
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-bg-hover transition-colors text-text-muted hover:text-text-primary"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Notification list */}
            <div className="flex-1 overflow-y-auto py-2 notification-scrollbar">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-text-muted">
                  <Bell size={40} className="opacity-30" />
                  <p className="text-sm font-inter">All caught up!</p>
                </div>
              ) : (
                Object.entries(groups).map(([type, items]) => {
                  if (items.length === 0) return null;
                  const cfg = typeConfig[type as keyof typeof typeConfig];
                  return (
                    <div key={type} className="mb-2">
                      <p className="px-5 py-2 text-[10px] font-inter font-semibold text-text-muted uppercase tracking-widest">
                        {groupLabels[type as keyof typeof groupLabels]}
                      </p>
                      {items.map((notif, i) => (
                        <motion.div
                          key={notif.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className={`mx-3 mb-1.5 p-4 rounded-xl border transition-all duration-200 ${
                            notif.read
                              ? 'border-transparent bg-transparent hover:bg-bg-hover'
                              : `${cfg.border} ${cfg.bg} hover:brightness-110`
                          }`}
                        >
                          <div className="flex gap-3">
                            <div className={`shrink-0 mt-0.5 ${notif.read ? 'text-text-muted' : cfg.text}`}>
                              {cfg.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className={`text-sm font-inter font-semibold ${notif.read ? 'text-text-secondary' : 'text-text-primary'}`}>
                                  {notif.title}
                                </p>
                                {!notif.read && (
                                  <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${cfg.dot}`} />
                                )}
                              </div>
                              <p className="text-xs font-inter text-text-muted leading-relaxed mt-1">
                                {notif.description}
                              </p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] font-inter text-text-muted/60">{notif.time}</span>
                                {!notif.read && (
                                  <button
                                    onClick={() => onMarkRead(notif.id)}
                                    className={`flex items-center gap-1 text-[10px] font-inter font-medium ${cfg.text} hover:brightness-125 transition-all`}
                                  >
                                    <Check size={10} /> Mark read
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-4 border-t border-border">
                <button
                  onClick={onClearAll}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border text-text-muted text-xs font-inter font-medium hover:bg-bg-hover hover:text-accent-rose hover:border-accent-rose/20 transition-all"
                >
                  <Trash2 size={14} />
                  Clear all notifications
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Hook to manage notification state
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return {
    notifications,
    isOpen,
    unreadCount,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    markRead,
    markAllRead,
    clearAll,
  };
};

export { NotificationPanel };
