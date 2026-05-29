import {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Inbox,
  Clock,
} from 'lucide-react';

import {
  notificationService,
  type Notification,
} from './services';
import LoadingSpinner from '../../shared/components/LoadingSpinner';
import EmptyState from '../../shared/components/EmptyState';

type NotificationResponse =
  | Notification[]
  | {
      data: Notification[];
    };

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
    },
  },
};

const timeAgo = (date: string) => {
  const diff = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (diff < 60) return 'Hace unos segundos';
  if (diff < 3600) {
    return `Hace ${Math.floor(diff / 60)} min`;
  }
  if (diff < 86400) {
    return `Hace ${Math.floor(diff / 3600)} h`;
  }
  return `Hace ${Math.floor(diff / 86400)} d`;
};

const getNotificationAccent = (title: string) => {
  const normalized = title.toLowerCase();

  if (normalized.includes('campa')) {
    return {
      card: 'from-[#F8FCFD] via-white to-[#EAF5FA]',
      icon: 'from-[#3484A5]/18 via-[#5CA6C5]/16 to-[#2CA792]/14 text-[#3484A5]',
      strip: 'from-[#3484A5] via-[#5CA6C5] to-[#2CA792]',
      badge: 'bg-[#3484A5]/10 text-[#3484A5] border-[#3484A5]/15',
    };
  }

  if (normalized.includes('publicaci')) {
    return {
      card: 'from-white via-[#F8FCFD] to-[#EAF5FA]',
      icon: 'from-[#2CA792]/18 via-[#5CA6C5]/16 to-[#F0C84F]/12 text-[#2C7290]',
      strip: 'from-[#2CA792] via-[#5CA6C5] to-[#F0C84F]',
      badge: 'bg-[#2CA792]/10 text-[#2C7290] border-[#2CA792]/15',
    };
  }

  return {
    card: 'from-white via-[#F8FCFD] to-[#EEF7FB]',
    icon: 'from-slate-100 via-white to-[#EAF5FA] text-[#5B7290]',
    strip: 'from-[#5B7290] via-[#5CA6C5] to-[#3484A5]',
    badge: 'bg-slate-100 text-slate-500 border-slate-200',
  };
};

export default function NotificationList() {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] =
    useState<number | 'all' | null>(null);

  const fetchNotifications = useCallback(() => {
    setLoading(true);

    notificationService
      .list()
      .then((response) => {
        const data =
          response.data as NotificationResponse;

        setNotifications(
          Array.isArray(data) ? data : data.data || []
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // Notifications are loaded when entering the inbox screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id: number) => {
    setProcessing(id);

    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } finally {
      setProcessing(null);
    }
  };

  const handleMarkAll = async () => {
    setProcessing('all');

    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } finally {
      setProcessing(null);
    }
  };

  const handleDelete = async (id: number) => {
    setProcessing(id);

    try {
      await notificationService.delete(id);
      fetchNotifications();
    } finally {
      setProcessing(null);
    }
  };

  const unread = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(44,167,146,0.16),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(92,166,197,0.22),transparent_30%),linear-gradient(135deg,#f8fbfd_0%,#eaf5fa_48%,#f5fbf9_100%)] p-4 sm:p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 right-0 w-[30rem] h-[30rem] bg-[#3484A5]/16 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-8 w-96 h-96 bg-[#2CA792]/14 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-[#F0C84F]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/25 mb-6 ring-1 ring-white/30"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 shadow-lg shadow-[#123647]/20">
                <Bell className="w-8 h-8 text-white" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-6 h-6 px-1 rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-white text-[11px] font-black flex items-center justify-center border-2 border-white shadow-lg shadow-rose-500/25">
                    {unread}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Notificaciones
                </h1>
                <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
                  {unread > 0
                    ? `${unread} nuevas por revisar`
                    : 'Todo al dia'}
                </p>
              </div>
            </div>

            {unread > 0 && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 border border-white/20 text-white font-semibold shadow-xl shadow-[#3484A5]/20 hover:bg-white/20 transition disabled:opacity-50"
                onClick={handleMarkAll}
                disabled={processing === 'all'}
              >
                <CheckCheck size={18} />
                {processing === 'all'
                  ? 'Marcando...'
                  : 'Marcar todo'}
              </motion.button>
            )}
          </div>
        </motion.div>

        {notifications.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white/95 via-[#F8FCFD]/90 to-[#EAF5FA]/85 p-8 shadow-2xl shadow-[#3484A5]/10 backdrop-blur-xl ring-1 ring-[#B7D6E3]/30">
            <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#2CA792]/12 blur-3xl" />
            <div className="absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#F0C84F]/10 blur-3xl" />
            <div className="relative">
              <EmptyState
                title="Sin notificaciones"
                message="No tienes notificaciones por el momento."
                icon={<Inbox size={42} strokeWidth={1.5} />}
              />
            </div>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {notifications.map((notification) => {
              const isUnread = !notification.is_read;
              const disabled =
                processing === notification.id;
              const accent = getNotificationAccent(
                notification.title
              );

              return (
                <motion.div
                  key={notification.id}
                  variants={itemVariants}
                  className={`group relative overflow-hidden rounded-3xl border p-4 sm:p-5 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl ${
                    isUnread
                      ? `bg-gradient-to-br ${accent.card} border-[#B7D6E3]/70 shadow-[#3484A5]/12 ring-1 ring-[#3484A5]/10`
                      : 'bg-gradient-to-br from-white/90 via-[#F8FCFD]/80 to-white/70 border-white/70 shadow-[#3484A5]/8 hover:bg-white'
                  }`}
                >
                  {isUnread && (
                    <div
                      className={`absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b ${accent.strip}`}
                    />
                  )}
                  <div className="absolute -right-16 -top-20 h-40 w-40 rounded-full bg-[#3484A5]/8 blur-3xl opacity-0 transition group-hover:opacity-100" />

                  <div className="relative flex gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border ${
                        isUnread
                          ? `bg-gradient-to-br ${accent.icon} border-[#B7D6E3]/60 shadow-lg shadow-[#3484A5]/10`
                          : 'bg-gradient-to-br from-white to-slate-100 text-slate-400 border-slate-200'
                      }`}
                    >
                      <Bell size={19} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm leading-relaxed text-slate-600">
                            <span
                              className={`font-black ${
                                isUnread
                                  ? 'text-slate-900'
                                  : 'text-slate-700'
                              }`}
                            >
                              {notification.title}
                            </span>{' '}
                            {notification.message}
                          </p>

                          <span
                            className={`mt-3 inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold ${
                              isUnread
                                ? accent.badge
                                : 'bg-slate-50 text-slate-400 border-slate-200'
                            }`}
                          >
                            <Clock size={13} />
                            {timeAgo(notification.created_at)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition">
                          {isUnread && (
                            <button
                              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-white text-emerald-600 shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-200/40 transition disabled:opacity-50"
                              onClick={() =>
                                handleMarkRead(
                                  notification.id
                                )
                              }
                              disabled={disabled}
                              title="Marcar como leida"
                            >
                              <Check size={15} />
                            </button>
                          )}

                          <button
                            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-red-200/70 bg-gradient-to-br from-red-50 to-white text-red-500 shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-200/40 transition disabled:opacity-50"
                            onClick={() =>
                              handleDelete(notification.id)
                            }
                            disabled={disabled}
                            title="Eliminar"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}

