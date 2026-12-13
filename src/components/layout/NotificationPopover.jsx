import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, AlertTriangle, Info, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePortal } from '../../context/PortalContext';

export function NotificationPopover({ open, onClose }) {
  const { alerts, unreadAlertsCount, markAlertRead, markAllAlertsRead } = usePortal();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-2 w-[360px] sm:w-[400px] rounded-2xl bg-white border border-[#E8E4DC] shadow-2xl z-40 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#EFECE6] bg-[#FAF9F6]">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#17172B]" />
                <span className="text-[13.5px] font-bold text-[#17172B]">
                  Notifications
                </span>
                {unreadAlertsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCEBED] text-[#B8224A]">
                    {unreadAlertsCount} unread
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={markAllAlertsRead}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            </div>

            <div className="max-h-[340px] overflow-y-auto divide-y divide-[#F1EFE9]">
              {alerts.slice(0, 6).map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => {
                    markAlertRead(alert.id);
                    onClose();
                    navigate('/budget/alerts');
                  }}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                    alert.read ? 'bg-white hover:bg-[#FAF9F6]' : 'bg-[#F4F8FC] hover:bg-[#EAF3FB]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      alert.severity === 'warning' || alert.severity === 'error'
                        ? 'bg-[#FDF4E2] text-[#A86200]'
                        : 'bg-[#E7F3FB] text-[#0077B6]'
                    }`}
                  >
                    {alert.severity === 'warning' || alert.severity === 'error' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Info className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#76798C]">
                        {alert.type}
                      </span>
                      {!alert.read && (
                        <span className="w-2 h-2 rounded-full bg-[#BC205B] shrink-0" />
                      )}
                    </div>
                    <p className="text-[13px] font-semibold text-[#17172B] line-clamp-1 mt-0.5">
                      {alert.title}
                    </p>
                    <p className="text-[12px] text-[#646778] line-clamp-2 mt-0.5">
                      {alert.message}
                    </p>
                    <p className="text-[11px] text-[#8B8E9F] mt-1">{alert.timestamp}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="px-4 py-2.5 border-t border-[#EFECE6] bg-[#FAF9F6]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/budget/alerts');
                }}
                className="w-full flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#17172B] hover:text-[#0077B6] py-1 cursor-pointer"
              >
                Open Alerts & Notifications Center
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
