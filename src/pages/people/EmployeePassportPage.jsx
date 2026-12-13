import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, MapPin, ShieldCheck, Tag } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';

export function EmployeePassportPage() {
  const { entityFilter, attendance, permissions, currentUser, liveEmployees } = usePortal();

  const scopedEmployees = useMemo(
    () =>
      liveEmployees.filter((e) => {
        const matchEntity = entityFilter === 'All' || e.entity === entityFilter;
        const matchManager =
          currentUser.rolePill !== 'Manager' || e.manager === currentUser.name;
        return matchEntity && matchManager;
      }),
    [liveEmployees, entityFilter, currentUser.rolePill, currentUser.name]
  );

  const [selectedEmpId, setSelectedEmpId] = useState(scopedEmployees[0]?.id || liveEmployees[0].id);

  const employee = useMemo(() => {
    if (!permissions.canSwitchEmployeePassport) {
      return (
        liveEmployees.find((e) => e.name === currentUser.name) ||
        liveEmployees[0]
      );
    }
    return scopedEmployees.find((e) => e.id === selectedEmpId) || scopedEmployees[0] || liveEmployees[0];
  }, [permissions.canSwitchEmployeePassport, currentUser.name, scopedEmployees, selectedEmpId, liveEmployees]);

  const liveAttendanceRecords = useMemo(
    () => attendance.filter((a) => a.employeeId === employee.id),
    [attendance, employee.id]
  );

  const pctHours = Math.min(100, Math.round((employee.totalHours / employee.targetHours) * 100));

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="INDIVIDUAL LEARNER RECORD"
        title="Employee Learning Passport"
        subtitle="Verified training hours, completed programmes, certifications, statutory compliance and competency tags."
        rightContent={
          permissions.canSwitchEmployeePassport ? (
            <select
              value={employee.id}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="h-10 px-4 rounded-full bg-white border border-[#DEDAD0] text-[13px] font-semibold text-[#17172B] cursor-pointer"
            >
              {scopedEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.id} · {emp.name} ({emp.entity})
                </option>
              ))}
            </select>
          ) : null
        }
      />

      {/* Profile Hero + Hours Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <div className="lg:col-span-8 rounded-2xl adani-gradient p-6 sm:p-7 text-white relative overflow-hidden flex flex-col justify-between">
          <div className="pointer-events-none -top-12 -right-12 absolute w-48 h-48 rounded-full border-[20px] border-white/10" />
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs text-white text-[22px] font-extrabold flex items-center justify-center border border-white/25">
                {employee.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <div className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/80">
                  {employee.id} · {employee.entity}
                </div>
                <h2 className="text-[24px] font-extrabold tracking-tight">{employee.name}</h2>
                <p className="text-[13.5px] text-white/90">
                  {employee.role} · {employee.department}
                </p>
              </div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-white text-[#17172B] text-[12px] font-bold">
              Compliance: {employee.complianceStatus}
            </span>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-white/20 flex flex-wrap gap-6 text-[12.5px] text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {employee.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Reporting Manager: <strong className="text-white">{employee.manager}</strong>
            </span>
          </div>
        </div>

        <Card animate className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
              <span>ANNUAL LEARNING HOURS</span>
              <Clock className="w-4 h-4 text-[#0077B6]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-[38px] font-extrabold text-[#17172B] leading-none">
                <AnimatedCounter value={employee.totalHours} decimals={1} />
              </span>
              <span className="text-[14px] text-[#646778]">/ {employee.targetHours} h target</span>
            </div>
            <div className="mt-4 w-full h-2.5 rounded-full bg-[#EFECE6] overflow-hidden">
              <div className="h-full rounded-full adani-gradient-horizontal" style={{ width: `${pctHours}%` }} />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EFECE6]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C] mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              COMPETENCY TAGS
            </div>
            <div className="flex flex-wrap gap-1.5">
              {employee.competencyTags.map((tag) => (
                <Badge key={tag} tone="blue">{tag}</Badge>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Completed Programs + Certifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card animate className="lg:col-span-7">
          <CardHeader
            eyebrow="LEARNING HISTORY"
            title="Completed Programmes & Attendance"
            subtitle="Verified completions from Portal, eVidyalaya & Percipio"
          />
          <div className="divide-y divide-[#F1EFE9]">
            {employee.completedPrograms.map((prog) => (
              <div key={prog.courseId} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#1D7A42] mt-1 shrink-0" />
                  <div>
                    <div className="text-[14px] font-bold text-[#17172B]">
                      <span className="text-[#0077B6] mr-1.5">{prog.courseId}</span>
                      {prog.name}
                    </div>
                    <div className="text-[12px] text-[#646778]">
                      Completed on {prog.date} · {prog.hours} hours credited
                    </div>
                  </div>
                </div>
                <Badge tone="green">Score {prog.score}</Badge>
              </div>
            ))}

            {liveAttendanceRecords.map((att) => (
              <div key={att.id} className="py-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[13.5px] font-semibold text-[#17172B]">
                    <span className="text-[#0077B6] mr-1.5">{att.courseId}</span>
                    {att.courseName}
                  </div>
                  <div className="text-[12px] text-[#646778]">
                    Session {att.sessionDate} · {att.source} · {att.hoursCredited} h
                  </div>
                </div>
                <Badge tone={statusToTone(att.status)}>{att.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card animate className="lg:col-span-5">
          <CardHeader
            eyebrow="CREDENTIALS"
            title="Certifications Earned"
            subtitle="Verified internal & vendor accreditations"
            action={<Award className="w-4 h-4 text-[#BC205B]" />}
          />
          {employee.certifications.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] text-center text-[13px] text-[#646778]">
              No certifications issued yet for the current cycle.
            </div>
          ) : (
            <div className="space-y-3">
              {employee.certifications.map((cert) => (
                <div key={cert.title} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E4DC] flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl adani-gradient text-white flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[13.5px] font-bold text-[#17172B]">{cert.title}</div>
                    <div className="text-[12px] text-[#646778] mt-0.5">
                      Issued by {cert.issuer} · {cert.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageWrapper>
  );
}
