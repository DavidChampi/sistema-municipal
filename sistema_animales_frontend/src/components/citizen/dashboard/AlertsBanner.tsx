import { useState } from 'react';
import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info, AlertTriangle, Syringe } from 'lucide-react';

export interface Alert {
  id: string;
  type: 'vaccine' | 'appointment' | 'complaint' | 'document';
  message: string;
  date?: Date;
  severity: 'info' | 'warning' | 'urgent';
}

interface AlertsBannerProps {
  alerts: Alert[];
}

const severityConfig = {
  info: { color: '#A8CBE0', bg: '#f0f6fa', text: '#2d5a77', icon: Info },
  warning: { color: '#E8A857', bg: '#fdf6ed', text: '#8a591c', icon: Syringe },
  urgent: { color: '#D4826A', bg: '#fdf3f0', text: '#853721', icon: AlertTriangle },
};

const AlertsBanner: FC<AlertsBannerProps> = ({ alerts: initialAlerts }) => {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);

  const dismissAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  if (alerts.length === 0) return null;

  return (
    <div className="mb-8 flex flex-col gap-3">
      <AnimatePresence>
        {alerts.map(alert => {
          const config = severityConfig[alert.severity];
          
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95, margin: 0 }}
              transition={{ duration: 0.3 }}
              className="relative overflow-hidden rounded-2xl p-4 shadow-sm"
              style={{ backgroundColor: config.bg, color: config.text }}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0" style={{ color: config.color }}>
                  <config.icon size={20} strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold leading-tight">{alert.message}</p>
                  {alert.date && (
                    <p className="mt-1 text-xs opacity-80 font-medium">
                      {alert.date.toLocaleDateString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="shrink-0 rounded-full p-1 opacity-50 transition-opacity hover:opacity-100"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default AlertsBanner;
