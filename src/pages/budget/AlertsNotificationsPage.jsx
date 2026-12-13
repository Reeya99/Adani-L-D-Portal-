import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, Plus, Search, AlertTriangle, Info, Mail, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { usePortal } from '../../context/PortalContext';

const ALERT_TYPES = [
  'All',
  'Learning Need Broadcast',
  'Nomination Reminder',
  'Readiness Alert',
  'Attendance Alert',
  'Feedback Reminder',
  'Compliance Reminder',
];

export function AlertsNotificationsPage() {
  const { alerts, auditLogs, unreadAlertsCount, markAlertRead, markAllAlertsRead, addAlert, permissions, currentUser } = usePortal();
  const [activeTab, setActiveTab] = useState('alerts'); // 'alerts' | 'audit'
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);

  const canViewAudit = currentUser.rolePill === 'HR / L&D' || currentUser.rolePill === 'Leadership';

  const [newAlert, setNewAlert] = useState({
    type: 'Compliance Reminder',
    title: '',
    message: '',
    recipient: 'All Department Managers',
    referenceId: 'POSH01',
    channel: 'Email + Portal',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      const matchType = typeFilter === 'All' || a.type.includes(typeFilter.split(' ')[0]);
      const matchQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        a.referenceId.toLowerCase().includes(q);
      return matchType && matchQ;
    });
  }, [alerts, typeFilter, search]);

  const handleSendAlert = (e) => {
    e.preventDefault();
    if (!newAlert.title.trim() || !newAlert.message.trim()) {
      toast.error('Please enter notification title and message');
      return;
    }
    addAlert({
      ...newAlert,
      severity: newAlert.type.includes('Alert') || newAlert.type.includes('Compliance') ? 'warning' : 'info',
    });
    toast.success('Notification logged and dispatched');
    setComposeOpen(false);
    setNewAlert({ ...newAlert, title: '', message: '' });
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="COMMUNICATION LOG"
        title="Alerts & Notifications"
        subtitle="Audit log of broadcasts, nomination reminders, readiness alerts, attendance exceptions and compliance nudges."
        rightContent={
          <div className="flex flex-wrap items-center gap-2.5">
            {canViewAudit && (
              <div className="inline-flex items-center bg-white border border-[#DEDAD0] rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('alerts')}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer ${
                    activeTab === 'alerts' ? 'bg-[#17172B] text-white' : 'text-[#646778]'
                  }`}
                >
                  Notifications ({alerts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'audit' ? 'bg-[#17172B] text-white' : 'text-[#646778]'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  Audit Trail ({auditLogs.length})
                </button>
              </div>
            )}
            {activeTab === 'alerts' && unreadAlertsCount > 0 && (
              <Button variant="secondary" onClick={markAllAlertsRead}>
                <CheckCheck className="w-4 h-4" />
                Mark all read ({unreadAlertsCount})
              </Button>
            )}
            {activeTab === 'alerts' && permissions.canIssueAlerts && (
              <Button variant="primary" onClick={() => setComposeOpen(true)}>
                <Plus className="w-4 h-4" />
                Issue Notification
              </Button>
            )}
          </div>
        }
      />

      {activeTab === 'audit' && canViewAudit ? (
        <DataTable
          keyField="id"
          pageSize={10}
          data={auditLogs}
          columns={[
            { key: 'timestamp', label: 'TIMESTAMP', sortable: true, render: (r) => <span className="tabular-nums text-[12.5px] text-[#646778]">{r.timestamp}</span> },
            { key: 'actor', label: 'ACTOR', render: (r) => <span className="font-semibold text-[#17172B]">{r.actor}</span> },
            { key: 'module', label: 'MODULE', render: (r) => <Badge tone="blue">{r.module}</Badge> },
            { key: 'action', label: 'CHANGE / AUDIT ACTION', render: (r) => <span className="text-[13px] text-[#17172B]">{r.action}</span> },
            { key: 'referenceId', label: 'REFERENCE', render: (r) => <span className="font-bold text-[#0077B6]">{r.referenceId}</span> },
          ]}
        />
      ) : (
      <>

      {/* Search & Category Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#8B8E9F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alerts or reference ID"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALERT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`h-8 px-3 rounded-full text-[12px] font-semibold border cursor-pointer ${
                typeFilter === t
                  ? 'bg-[#17172B] text-white border-[#17172B]'
                  : 'bg-white text-[#4A4D5E] border-[#DEDAD0] hover:bg-[#FAF8F4]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications match" description="Try clearing your search or category filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => (
            <Card
              key={alert.id}
              hoverable
              onClick={() => markAlertRead(alert.id)}
              className={`cursor-pointer transition-colors ${
                alert.read ? 'bg-white' : 'bg-[#F5FAFE] border-[#C9E4F7]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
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

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge tone={alert.severity === 'warning' ? 'amber' : alert.severity === 'error' ? 'red' : 'blue'}>
                        {alert.type}
                      </Badge>
                      <span className="text-[11.5px] font-bold text-[#0077B6]">{alert.referenceId}</span>
                      {!alert.read && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#BC205B]">
                          <span className="w-2 h-2 rounded-full bg-[#BC205B]" />
                          Unread
                        </span>
                      )}
                    </div>
                    <h3 className="text-[15px] font-bold text-[#17172B]">{alert.title}</h3>
                    <p className="mt-1 text-[13px] text-[#4A4D5E]">{alert.message}</p>
                    <div className="mt-2 flex flex-wrap gap-4 text-[12px] text-[#76798C]">
                      <span>Recipient: <strong className="text-[#17172B]">{alert.recipient}</strong></span>
                      <span>Channel: <strong className="text-[#17172B]">{alert.channel}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="text-[12px] font-medium text-[#76798C] shrink-0 tabular-nums">
                  {alert.timestamp}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      </>
      )}

      {/* Compose Alert Modal */}
      <Modal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="Issue Portal Notification"
        subtitle="Creates a tracked operational reminder or broadcast log entry."
        footer={
          <>
            <Button variant="secondary" onClick={() => setComposeOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" onClick={handleSendAlert}>
              <Mail className="w-4 h-4" />
              Send &amp; Log Notification
            </Button>
          </>
        }
      >
        <form onSubmit={handleSendAlert} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Trigger Type</label>
              <select
                value={newAlert.type}
                onChange={(e) => setNewAlert((p) => ({ ...p, type: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white"
              >
                {ALERT_TYPES.slice(1).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Reference Course / Need ID</label>
              <input
                type="text"
                value={newAlert.referenceId}
                onChange={(e) => setNewAlert((p) => ({ ...p, referenceId: e.target.value }))}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Recipient Audience</label>
            <input
              type="text"
              value={newAlert.recipient}
              onChange={(e) => setNewAlert((p) => ({ ...p, recipient: e.target.value }))}
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Title *</label>
            <input
              type="text"
              value={newAlert.title}
              onChange={(e) => setNewAlert((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Reminder: Complete SAF101 venue check"
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Message *</label>
            <textarea
              rows={3}
              value={newAlert.message}
              onChange={(e) => setNewAlert((p) => ({ ...p, message: e.target.value }))}
              placeholder="Detailed notification content..."
              className="w-full p-3 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
}
