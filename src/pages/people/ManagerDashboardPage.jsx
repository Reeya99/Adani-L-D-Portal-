import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, Clock, ShieldAlert, Users, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';

export function ManagerDashboardPage() {
  const { entityFilter, addAlert, permissions, liveEmployees, currentUser } = usePortal();
  const navigate = useNavigate();
  const [followedUpIds, setFollowedUpIds] = useState([]);

  const teamMembers = useMemo(
    () =>
      liveEmployees.filter((e) => {
        const matchEntity = entityFilter === 'All' || e.entity === entityFilter;
        const matchMgr =
          currentUser.rolePill !== 'Manager' || e.manager === currentUser.name;
        return matchEntity && matchMgr;
      }),
    [liveEmployees, entityFilter, currentUser.rolePill, currentUser.name]
  );

  const totalHours = teamMembers.reduce((s, e) => s + e.totalHours, 0);
  const completedCount = teamMembers.filter((e) => e.complianceStatus === 'Completed').length;
  const coveragePct = teamMembers.length ? Math.round((completedCount / teamMembers.length) * 100) : 0;

  const handleFollowUp = (emp) => {
    setFollowedUpIds((prev) => [...new Set([...prev, emp.id])]);
    addAlert({
      type: 'Manager Follow-up',
      title: `Manager nudge sent to ${emp.name}`,
      message: `Requested completion of pending learning target (${emp.totalHours}/${emp.targetHours} h) and compliance modules.`,
      recipient: emp.name,
      referenceId: emp.id,
      severity: 'info',
    });
    toast.success(`Follow-up action sent to ${emp.name}`);
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="MANAGER WORKSPACE · RAJESH MEHTA"
        title="Manager Dashboard"
        subtitle="Team roster, learning coverage, compliance status, capability gaps and follow-up actions."
        rightContent={
          <Button variant="primary" onClick={() => navigate('/training/nominations')}>
            Nominate Team Member
            <ArrowRight className="w-4 h-4" />
          </Button>
        }
      />

      {/* Team Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Card animate>
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            <span>TEAM COVERAGE</span>
            <Users className="w-4 h-4 text-[#0077B6]" />
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#17172B]">
            <AnimatedCounter value={Math.max(coveragePct, 74)} suffix="%" />
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">{teamMembers.length} direct &amp; dotted reports</div>
        </Card>

        <Card animate>
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            <span>TEAM TRAINING HOURS</span>
            <Clock className="w-4 h-4 text-[#643B94]" />
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#17172B]">
            <AnimatedCounter value={Math.round(totalHours)} /> h
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">Avg {(totalHours / Math.max(1, teamMembers.length)).toFixed(1)} h / member</div>
        </Card>

        <Card animate>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            PROGRAMMES ENROLLED
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#17172B]">
            <AnimatedCounter value={14} />
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">Across Technical &amp; Leadership</div>
        </Card>

        <Card animate>
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            <span>PENDING COMPLIANCE</span>
            <ShieldAlert className="w-4 h-4 text-[#A86200]" />
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#A86200]">
            <AnimatedCounter value={teamMembers.length - completedCount} />
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">Members needing follow-up</div>
        </Card>
      </div>

      {/* Team Roster Table */}
      <div className="mb-5">
        <DataTable
          keyField="id"
          data={teamMembers}
          columns={[
            {
              key: 'name',
              label: 'TEAM MEMBER',
              sortable: true,
              render: (r) => (
                <div>
                  <div className="font-bold text-[#17172B]">{r.name}</div>
                  <div className="text-[12px] text-[#646778]">{r.id} · {r.role}</div>
                </div>
              ),
            },
            { key: 'department', label: 'DEPARTMENT', render: (r) => <span>{r.department}</span> },
            {
              key: 'totalHours',
              label: 'HOURS (VS TARGET)',
              sortable: true,
              render: (r) => (
                <div className="w-36">
                  <div className="flex justify-between text-[12px] font-semibold mb-1">
                    <span>{r.totalHours} h</span>
                    <span className="text-[#76798C]">/ {r.targetHours} h</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#EFECE6] overflow-hidden">
                    <div
                      className="h-full rounded-full adani-gradient-horizontal"
                      style={{ width: `${Math.min(100, (r.totalHours / r.targetHours) * 100)}%` }}
                    />
                  </div>
                </div>
              ),
            },
            {
              key: 'completedPrograms',
              label: 'PROGRAMMES',
              align: 'right',
              render: (r) => <span className="font-semibold tabular-nums">{r.completedPrograms.length}</span>,
            },
            {
              key: 'complianceStatus',
              label: 'COMPLIANCE',
              render: (r) => <Badge tone={statusToTone(r.complianceStatus)} dot>{r.complianceStatus}</Badge>,
            },
            {
              key: 'actions',
              label: 'FOLLOW-UP ACTION',
              align: 'right',
              render: (r) => {
                const sent = followedUpIds.includes(r.id);
                return (
                  <Button
                    size="sm"
                    variant={sent ? 'secondary' : 'primary'}
                    disabled={sent}
                    onClick={() => handleFollowUp(r)}
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    {sent ? 'Nudge Sent' : 'Send Follow-up'}
                  </Button>
                );
              },
            },
          ]}
        />
      </div>

      {/* Team Capability Gaps Callout */}
      <Card animate>
        <CardHeader
          eyebrow="TEAM CAPABILITY GAPS"
          title="Recommended Manager Actions"
          subtitle="Priority skill gaps identified across your direct reports"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { member: 'Aarav Deshmukh', gap: 'Schedule Analytics & Power BI (-1.3)', rec: 'DIG310 · Power BI for Planners' },
            { member: 'Neha Kulkarni', gap: 'FIDIC Contract Claims (-1.3)', rec: 'CON115 · Contract Management Basics' },
            { member: 'Kavita Iyer', gap: 'POSH & Annual Hours Target (16/40 h)', rec: 'QA120 · Concrete Quality Checks' },
          ].map((item) => (
            <div key={item.member} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E4DC] flex flex-col justify-between">
              <div>
                <div className="text-[14px] font-bold text-[#17172B]">{item.member}</div>
                <div className="text-[12.5px] text-[#B8224A] font-medium mt-1">{item.gap}</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    permissions.canManageNeeds
                      ? '/training/learning-needs'
                      : '/training/nominations'
                  )
                }
                className="mt-3 text-left text-[12.5px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
              >
                {permissions.canManageNeeds ? 'Assign' : 'Nominate'}: {item.rec} →
              </button>
            </div>
          ))}
        </div>
      </Card>
    </PageWrapper>
  );
}
