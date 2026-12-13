import React, { useMemo, useState } from 'react';
import { CheckSquare, Square, Users, Calendar, ShieldCheck, AlertTriangle, CalendarCheck2 } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { usePortal } from '../../context/PortalContext';

const CHECKLIST_ITEMS = [
  { key: 'approval', label: 'Approval Readiness' },
  { key: 'content', label: 'Content Readiness' },
  { key: 'trainer', label: 'Trainer Readiness' },
  { key: 'venue', label: 'Venue Readiness' },
  { key: 'contract', label: 'Contract Readiness' },
  { key: 'invite', label: 'Invitation Readiness' },
  { key: 'logistics', label: 'Logistics Readiness' },
  { key: 'feedback', label: 'Feedback Setup Readiness' },
];

export function TrainingReadinessPage() {
  const { readinessList, toggleReadinessItem, publishReadinessToCalendar, entityFilter } = usePortal();
  const [statusFilter, setStatusFilter] = useState('All');

  const enriched = useMemo(() => {
    return readinessList
      .filter((r) => entityFilter === 'All' || r.entity === 'All' || r.entity === entityFilter)
      .map((r) => {
        const doneCount = CHECKLIST_ITEMS.filter((item) => r.checklist[item.key]).length;
        const pct = Math.round((doneCount / CHECKLIST_ITEMS.length) * 100);
        const status = pct >= 85 ? 'Ready' : 'At-risk';
        return { ...r, doneCount, pct, status };
      })
      .filter((r) => statusFilter === 'All' || r.status === statusFilter);
  }, [readinessList, entityFilter, statusFilter]);

  const readyCount = enriched.filter((r) => r.status === 'Ready').length;
  const atRiskCount = enriched.filter((r) => r.status === 'At-risk').length;

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="PRE-DELIVERY CHECKLIST"
        title="Training Readiness"
        subtitle="Track Approval, Content, Trainer, Venue, Contract, Invite, Logistics and Feedback readiness before publishing."
        rightContent={
          <div className="inline-flex items-center gap-1 bg-white border border-[#DEDAD0] rounded-full p-1">
            {['All', 'Ready', 'At-risk'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer ${
                  statusFilter === st ? 'bg-[#17172B] text-white' : 'text-[#646778]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <Card padding="p-4" className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">TOTAL TRACKED</div>
            <div className="mt-1 text-[26px] font-bold text-[#17172B]">{enriched.length}</div>
          </div>
          <ShieldCheck className="w-6 h-6 text-[#0077B6]" />
        </Card>
        <Card padding="p-4" className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">READY TO DELIVER</div>
            <div className="mt-1 text-[26px] font-bold text-[#1D7A42]">{readyCount}</div>
          </div>
          <Badge tone="green">≥ 85% complete</Badge>
        </Card>
        <Card padding="p-4" className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">AT-RISK PROGRAMMES</div>
            <div className="mt-1 text-[26px] font-bold text-[#A86200]">{atRiskCount}</div>
          </div>
          <AlertTriangle className="w-6 h-6 text-[#A86200]" />
        </Card>
      </div>

      {/* Checklist Cards */}
      <div className="space-y-4">
        {enriched.map((program) => (
          <Card key={program.id} animate>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#EFECE6]">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[12px] font-bold text-[#0077B6]">{program.courseId}</span>
                  <Badge tone={statusToTone(program.status)} dot>{program.status}</Badge>
                  <Badge tone={statusToTone(program.mode)}>{program.mode}</Badge>
                  <Badge tone="neutral">{program.audienceCategory}</Badge>
                </div>
                <h3 className="text-[18px] font-bold text-[#17172B]">{program.courseName}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-[12.5px] text-[#646778]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {program.dateTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {program.attendeeCount} attendees · {program.attendeeSource}
                  </span>
                </div>
              </div>

              <div className="lg:w-72 shrink-0 flex flex-col items-stretch lg:items-end gap-2.5">
                <div className="w-full">
                  <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                    <span className="font-medium text-[#646778]">
                      {program.doneCount} of 8 gates complete
                    </span>
                    <span className="font-extrabold text-[#17172B] tabular-nums">{program.pct}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EFECE6] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        program.status === 'Ready' ? 'bg-[#1D7A42]' : 'adani-gradient-horizontal'
                      }`}
                      style={{ width: `${program.pct}%` }}
                    />
                  </div>
                </div>

                {program.publishedToCalendar ? (
                  <Badge tone="green">
                    <CalendarCheck2 className="w-3.5 h-3.5" />
                    Published to Calendar
                  </Badge>
                ) : (
                  <Button
                    size="sm"
                    variant={program.status === 'Ready' ? 'gradient' : 'secondary'}
                    disabled={program.status !== 'Ready'}
                    onClick={() => publishReadinessToCalendar(program.id)}
                  >
                    <CalendarCheck2 className="w-3.5 h-3.5" />
                    {program.status === 'Ready' ? 'Publish to Calendar' : 'Complete Readiness to Publish'}
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(program.checklist[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleReadinessItem(program.id, item.key)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      checked
                        ? 'bg-[#E7F6EC]/50 border-[#CDEBD6] text-[#17172B]'
                        : 'bg-[#FAF9F6] border-[#E8E4DC] text-[#646778] hover:border-[#0077B6]/40'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#1D7A42] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#9B9EAE] shrink-0" />
                    )}
                    <span className="text-[12.5px] font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </PageWrapper>
  );
}
