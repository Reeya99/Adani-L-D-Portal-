import React, { useMemo, useState } from 'react';
import { Bell, CheckCircle2, Download, Search, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';
import { EMPLOYEES_DATA } from '../../data/seedData';
import { downloadCSV } from '../../utils/formatters';

export function CompliancePage() {
  const { compliance, sendComplianceReminder, markComplianceCompleted, entityFilter, permissions, currentUser } = usePortal();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const managerTeamIds = useMemo(
    () => new Set(EMPLOYEES_DATA.filter((e) => e.manager === currentUser.name).map((e) => e.id)),
    [currentUser.name]
  );

  const scoped = useMemo(
    () =>
      compliance.filter((c) => {
        const matchEntity = entityFilter === 'All' || c.entity === entityFilter;
        const matchMgr =
          currentUser.rolePill !== 'Manager' || managerTeamIds.has(c.employeeId);
        return matchEntity && matchMgr;
      }),
    [compliance, entityFilter, currentUser.rolePill, managerTeamIds]
  );

  const stats = useMemo(() => {
    const total = scoped.length || 1;
    const completed = scoped.filter((c) => c.status === 'Completed').length;
    const started = scoped.filter((c) => c.status === 'Started').length;
    const pending = scoped.filter((c) => c.status === 'Pending').length;
    const notStarted = scoped.filter((c) => c.status === 'Not Started').length;
    return {
      completed,
      started,
      pending,
      notStarted,
      pct: Math.round((completed / total) * 100),
    };
  }, [scoped]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped.filter((c) => {
      const matchSt = statusFilter === 'All' || c.status === statusFilter;
      const matchQ =
        !q ||
        c.employeeName.toLowerCase().includes(q) ||
        c.employeeId.toLowerCase().includes(q) ||
        c.courseId.toLowerCase().includes(q) ||
        c.programName.toLowerCase().includes(q);
      return matchSt && matchQ;
    });
  }, [scoped, statusFilter, search]);

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="STATUTORY & MANDATORY TRACKING"
        title="Compliance"
        subtitle="Track mandatory training completion by employee and programme with automated follow-up nudges."
        rightContent={
          <Button
            variant="secondary"
            onClick={() => {
              downloadCSV('adani-compliance-report.csv', filtered);
              toast.success('Compliance report exported');
            }}
          >
            <Download className="w-4 h-4 text-[#646778]" />
            Export Register
          </Button>
        }
      />

      {/* Compliance Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        <div className="col-span-2 lg:col-span-1 rounded-2xl adani-gradient p-5 text-white">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/80">
            COMPLIANCE RATE
          </div>
          <div className="mt-1.5 text-[34px] font-extrabold leading-none">
            <AnimatedCounter value={stats.pct} suffix="%" />
          </div>
          <div className="mt-1 text-[12px] text-white/85">Mandatory assignments</div>
        </div>

        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">COMPLETED</div>
          <div className="mt-1.5 text-[28px] font-bold text-[#1D7A42]">{stats.completed}</div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">STARTED</div>
          <div className="mt-1.5 text-[28px] font-bold text-[#0077B6]">{stats.started}</div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">PENDING</div>
          <div className="mt-1.5 text-[28px] font-bold text-[#A86200]">{stats.pending}</div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">NOT STARTED</div>
          <div className="mt-1.5 text-[28px] font-bold text-[#B8224A]">{stats.notStarted}</div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#8B8E9F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee or mandatory module"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Completed', 'Started', 'Pending', 'Not Started'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold border cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#17172B] text-white border-[#17172B]'
                  : 'bg-white text-[#4A4D5E] border-[#DEDAD0] hover:bg-[#FAF8F4]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        keyField="id"
        data={filtered}
        columns={[
          {
            key: 'employeeName',
            label: 'EMPLOYEE',
            sortable: true,
            render: (r) => (
              <div>
                <div className="font-semibold text-[#17172B]">{r.employeeName}</div>
                <div className="text-[12px] text-[#646778]">{r.employeeId} · {r.department}</div>
              </div>
            ),
          },
          {
            key: 'programName',
            label: 'MANDATORY MODULE',
            sortable: true,
            render: (r) => (
              <div>
                <span className="font-bold text-[#0077B6] mr-1.5">{r.courseId}</span>
                <span className="font-semibold text-[#17172B]">{r.programName}</span>
              </div>
            ),
          },
          { key: 'dueDate', label: 'DUE DATE', sortable: true },
          {
            key: 'status',
            label: 'STATUS',
            sortable: true,
            render: (r) => <Badge tone={statusToTone(r.status)} dot>{r.status}</Badge>,
          },
          { key: 'lastReminder', label: 'LAST REMINDER' },
          {
            key: 'actions',
            label: 'FOLLOW-UP',
            align: 'right',
            render: (r) =>
              r.status === 'Completed' ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D7A42]">
                  <ShieldCheck className="w-4 h-4" />
                  Compliant
                </span>
              ) : permissions.canManageCompliance ? (
                <div className="inline-flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => sendComplianceReminder(r.id)}>
                    <Bell className="w-3.5 h-3.5" />
                    Remind
                  </Button>
                  {permissions.canManageCourses && (
                    <Button size="sm" variant="primary" onClick={() => markComplianceCompleted(r.id)}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Done
                    </Button>
                  )}
                </div>
              ) : (
                <span className="text-[12px] text-[#76798C]">View only</span>
              ),
          },
        ]}
      />
    </PageWrapper>
  );
}
