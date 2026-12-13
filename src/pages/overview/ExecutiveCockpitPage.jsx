import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, ChevronDown, Download, ArrowUpRight, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { usePortal } from '../../context/PortalContext';
import {
  CAPABILITY_PILLARS_DATA,
  EXECUTIVE_KPI_BY_ENTITY,
  MONTHLY_HOURS_DATA,
} from '../../data/seedData';
import { downloadCSV } from '../../utils/formatters';

export function ExecutiveCockpitPage() {
  const {
    entityFilter,
    periodFilter,
    setPeriodFilter,
    pillarFilter,
    setPillarFilter,
    calendarEvents,
    readinessList,
    canAccessRoute,
  } = usePortal();
  const navigate = useNavigate();

  const navigateIfAllowed = (path, restrictedLabel) => {
    if (canAccessRoute(path)) {
      navigate(path);
    } else {
      toast(`${restrictedLabel} is restricted to HR / L&D Admin`, { icon: '🔒' });
    }
  };

  const kpi = EXECUTIVE_KPI_BY_ENTITY[entityFilter] || EXECUTIVE_KPI_BY_ENTITY.All;

  const periodFactor = periodFilter === 'Q3 FY 2026–27' ? 0.36 : periodFilter === 'Full Year FY27' ? 1.18 : 1;
  const pillarFactor = pillarFilter === 'All pillars' ? 1 : 0.38;
  const combinedFactor = periodFactor * pillarFactor;

  const scaledHours = Math.round(kpi.learningHours * combinedFactor);
  const scaledPrograms = Math.max(4, Math.round(kpi.programsDelivered * combinedFactor));
  const scaledAvg = Math.round(kpi.avgMonthlyHours * combinedFactor);

  const monthlyChartData = useMemo(() => {
    return MONTHLY_HOURS_DATA.map((row) => {
      const base =
        entityFilter === 'Adani Realty'
          ? row.adaniRealty
          : entityFilter === 'NMDPL'
          ? row.nmdpl
          : row.adaniRealty + row.nmdpl;
      return {
        month: row.month,
        classroom: Math.round(base * 0.56 * combinedFactor),
        virtual: Math.round(base * 0.44 * combinedFactor),
        total: Math.round(base * combinedFactor),
      };
    });
  }, [entityFilter, combinedFactor]);

  const upcomingPrograms = useMemo(() => {
    return calendarEvents
      .filter((e) => entityFilter === 'All' || e.entity === 'All' || e.entity === entityFilter)
      .slice(0, 5);
  }, [calendarEvents, entityFilter]);

  const atRiskReadiness = useMemo(() => {
    return readinessList.filter((r) => {
      const done = Object.values(r.checklist).filter(Boolean).length;
      return done < 7;
    }).length;
  }, [readinessList]);

  const lifecycleRoutes = {
    'Need identified': '/people/competency',
    Broadcast: '/training/learning-needs',
    Nominations: '/training/nominations',
    Readiness: '/training/readiness',
    Scheduled: '/training/calendar',
    Delivered: '/training/attendance',
    Effectiveness: '/overview/effectiveness',
    Closed: '/budget/aop',
  };

  const handleExport = () => {
    downloadCSV(`adani-ld-cockpit-${entityFilter.toLowerCase().replace(/\s+/g, '-')}.csv`, [
      {
        Entity: entityFilter,
        Period: periodFilter,
        Pillar: pillarFilter,
        CoveragePct: `${kpi.coveragePct}%`,
        CoveredEmployees: kpi.coveredEmployees,
        TotalEmployees: kpi.totalEmployees,
        LearningHours: scaledHours,
        ProgramsDelivered: scaledPrograms,
        CompletionRate: `${kpi.completionRate}%`,
        BudgetActualCr: kpi.budgetActualCr,
        BudgetPlanCr: kpi.budgetPlanCr,
      },
    ]);
    toast.success('Executive Cockpit summary exported to CSV');
  };

  const subtitleText =
    entityFilter === 'All'
      ? 'How learning is going across Adani Realty and NMDPL this year.'
      : `How learning is going across ${entityFilter} this year.`;

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="FY 2026–27 · APRIL TO DECEMBER"
        title="Executive Cockpit"
        subtitle={subtitleText}
        rightContent={
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-[#76798C] pl-1">Period</label>
              <div className="relative">
                <select
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value)}
                  className="appearance-none h-10 pl-4 pr-9 rounded-full bg-white border border-[#DEDAD0] text-[13px] font-semibold text-[#17172B] focus:outline-none focus:border-[#0077B6] cursor-pointer"
                >
                  <option>Apr – Dec 2026</option>
                  <option>Q3 FY 2026–27</option>
                  <option>Full Year FY27</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#646778] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-[#76798C] pl-1">Pillar</label>
              <div className="relative">
                <select
                  value={pillarFilter}
                  onChange={(e) => setPillarFilter(e.target.value)}
                  className="appearance-none h-10 pl-4 pr-9 rounded-full bg-white border border-[#DEDAD0] text-[13px] font-semibold text-[#17172B] focus:outline-none focus:border-[#0077B6] cursor-pointer"
                >
                  <option>All pillars</option>
                  <option>Functional</option>
                  <option>Leadership</option>
                  <option>Digital</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#646778] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="h-10 px-5 rounded-full bg-white border border-[#DEDAD0] hover:bg-[#FAF8F4] text-[13px] font-semibold text-[#17172B] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#646778]" />
              Export
            </button>
          </div>
        }
      />

      {/* Row 1: Hero Gradient Coverage Card + 4-Metric White Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-4 relative overflow-hidden rounded-2xl adani-gradient p-6 sm:p-7 text-white shadow-sm flex flex-col justify-between min-h-[218px]"
        >
          {/* Decorative Figma ring watermark */}
          <div className="pointer-events-none absolute -top-14 -right-12 w-48 h-48 rounded-full border-[22px] border-white/10" />
          <div className="relative z-10">
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-white/80">
              LEARNING COVERAGE
            </div>
            <div className="mt-2.5 text-[48px] sm:text-[52px] font-extrabold leading-none tracking-[-0.03em]">
              <AnimatedCounter value={kpi.coveragePct} suffix="%" />
            </div>
            <p className="mt-3 text-[13.5px] text-white/90 leading-relaxed max-w-[280px]">
              of employees finished at least one programme this year —{' '}
              <span className="font-semibold text-white">
                {kpi.coveredEmployees.toLocaleString('en-IN')} of {kpi.totalEmployees.toLocaleString('en-IN')} people
              </span>
              .
            </p>
          </div>
          <div className="relative z-10 mt-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/18 backdrop-blur-xs text-[12px] font-semibold text-white">
              <span>▲</span> {kpi.coverageDelta}
            </span>
          </div>
        </motion.div>

        <Card animate className="lg:col-span-8 flex flex-col justify-between">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-0 sm:divide-x sm:divide-[#EFECE6]">
            <div className="sm:pr-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                LEARNING HOURS
              </div>
              <div className="mt-2 text-[28px] sm:text-[32px] font-bold text-[#17172B] tracking-tight">
                <AnimatedCounter value={scaledHours} />
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#646778]">{kpi.hoursDelta}</div>
            </div>

            <div className="sm:px-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                PROGRAMMES DELIVERED
              </div>
              <div className="mt-2 text-[28px] sm:text-[32px] font-bold text-[#17172B] tracking-tight">
                <AnimatedCounter value={scaledPrograms} />
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#646778]">{kpi.programsQuarter}</div>
            </div>

            <div className="sm:px-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                COMPLETION RATE
              </div>
              <div className="mt-2 text-[28px] sm:text-[32px] font-bold text-[#17172B] tracking-tight">
                <AnimatedCounter value={kpi.completionRate} suffix="%" />
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#646778]">of nominated learners</div>
            </div>

            <div className="sm:pl-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                L&amp;D INVESTMENT
              </div>
              <div className="mt-2 text-[28px] sm:text-[32px] font-bold text-[#17172B] tracking-tight">
                ₹{kpi.budgetActualCr.toFixed(2)} Cr
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#646778]">SAP actual, read-only</div>
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-[#F1EFE9]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] mb-2">
              <span className="font-medium text-[#4A4D5E]">
                Budget used:{' '}
                <strong className="text-[#17172B]">
                  ₹{kpi.budgetActualCr.toFixed(2)} Cr SAP Actual
                </strong>{' '}
                of ₹{kpi.budgetPlanCr.toFixed(1)} Cr HR Plan
              </span>
              <span className="font-bold text-[#17172B] tabular-nums">{kpi.budgetUtilPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#F2EFE9] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${kpi.budgetUtilPct}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full adani-gradient-horizontal"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Row 2: Training Lifecycle Card (Exact Figma Stepper) */}
      <Card animate className="mb-5">
        <CardHeader
          eyebrow="TRAINING LIFECYCLE"
          title="Where programmes are right now"
          subtitle="Learning needs at each stage of the 12-step lifecycle, grouped"
          action={
            <button
              type="button"
              onClick={() => navigateIfAllowed('/training/readiness', 'Training Readiness')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FDF4E2] border border-[#F5DFB5] text-[#A86200] text-[12px] font-semibold hover:bg-[#FCEACA] transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {atRiskReadiness} programmes at risk
            </button>
          }
        />

        <div className="relative pt-3 overflow-x-auto pb-2">
          <div className="min-w-[760px]">
            {/* Gradient horizontal connector bar behind circles */}
            <div className="relative h-4 flex items-center mx-3 mb-4">
              <div className="w-full h-[2px] adani-gradient-horizontal opacity-85" />
              <div className="absolute inset-0 grid grid-cols-8 items-center">
                {kpi.lifecycle.map((stage) => (
                  <div key={stage.stage} className="flex justify-start">
                    <span
                      className={`w-2.5 h-2.5 rounded-full border-2 ${
                        stage.highlight
                          ? 'bg-[#B26A00] border-[#B26A00] ring-4 ring-[#FDF4E2]'
                          : 'bg-white border-[#17172B]'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-8 gap-3">
              {kpi.lifecycle.map((stage) => (
                <button
                  key={stage.stage}
                  type="button"
                  onClick={() =>
                    navigateIfAllowed(
                      lifecycleRoutes[stage.stage] || '/training/master',
                      stage.stage
                    )
                  }
                  className="text-left group rounded-xl p-2 -m-2 hover:bg-[#FAF8F4] transition-colors cursor-pointer"
                >
                  <div
                    className={`text-[26px] font-bold tracking-tight tabular-nums ${
                      stage.highlight ? 'text-[#B26A00]' : 'text-[#17172B]'
                    }`}
                  >
                    <AnimatedCounter value={stage.count} duration={0.65} />
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#17172B] group-hover:text-[#0077B6] transition-colors">
                    {stage.stage}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#76798C]">{stage.note}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Row 3: Hours by Month + Capability Pillars Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <Card animate className="lg:col-span-7">
          <CardHeader
            eyebrow="LEARNING HOURS"
            title="Hours by month"
            subtitle="Classroom, virtual and e-learning combined"
            action={
              <span className="px-3 py-1 rounded-full bg-[#F3F1EC] border border-[#E4E0D7] text-[12px] font-semibold text-[#17172B] tabular-nums">
                Avg {scaledAvg.toLocaleString('en-IN')} h
              </span>
            }
          />
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData} barSize={22}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#76798C', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#76798C', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: '#F5F3EF' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E8E4DC',
                    boxShadow: '0 8px 24px rgba(23,23,43,0.08)',
                    fontSize: '12.5px',
                  }}
                />
                <Bar dataKey="classroom" name="Classroom / Offline" stackId="a" fill="#0077B6" radius={[0, 0, 4, 4]} />
                <Bar dataKey="virtual" name="Virtual / eVidyalaya" stackId="a" fill="#643B94" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card animate className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader
              eyebrow="CAPABILITY PILLARS"
              title="Coverage against target"
              subtitle="Functional, Leadership and Digital readiness"
              action={
                <button
                  type="button"
                  onClick={() => navigate('/overview/capability')}
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
                >
                  Deep dive <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              }
            />

            <div className="space-y-4 mt-2">
              {CAPABILITY_PILLARS_DATA.map((pillar) => {
                const pct =
                  entityFilter === 'All'
                    ? pillar.coveragePct
                    : pillar.entityBreakdown[entityFilter] || pillar.coveragePct;
                return (
                  <div key={pillar.pillar} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div>
                        <span className="text-[13.5px] font-bold text-[#17172B]">
                          {pillar.pillar} Pillar
                        </span>
                        <span className="ml-2 text-[11.5px] text-[#76798C]">
                          {pillar.covered.toLocaleString('en-IN')} / {pillar.target.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <span className="text-[13.5px] font-bold text-[#17172B] tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E8E4DC] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full adani-gradient-horizontal"
                      />
                    </div>
                    <div className="mt-1.5 text-[11.5px] text-[#646778]">
                      Top gap: <span className="font-medium text-[#17172B]">{pillar.topGap}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Row 4: Upcoming Training Programs */}
      <Card animate className="mb-5">
        <CardHeader
          eyebrow="UPCOMING TRAINING"
          title="Published programmes on the calendar"
          subtitle="Next scheduled batches across Adani Realty and NMDPL"
          action={
            <button
              type="button"
              onClick={() => navigate('/training/calendar')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#DEDAD0] bg-white hover:bg-[#FAF8F4] text-[12.5px] font-semibold text-[#17172B] cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              Open full calendar
            </button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {upcomingPrograms.map((evt) => (
            <button
              key={evt.id}
              type="button"
              onClick={() => navigate('/training/calendar')}
              className="text-left p-4 rounded-xl border border-[#EAE7E0] bg-[#FAF9F6] hover:bg-white hover:border-[#0077B6]/40 hover:shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold text-[#0077B6] tabular-nums">
                  {evt.courseId}
                </span>
                <Badge tone={statusToTone(evt.categoryType)}>{evt.mode}</Badge>
              </div>
              <div className="text-[13.5px] font-bold text-[#17172B] line-clamp-1">
                {evt.title}
              </div>
              <div className="mt-1.5 text-[12px] text-[#646778]">
                {evt.date} · {evt.time}
              </div>
              <div className="mt-1 text-[11.5px] text-[#76798C] truncate">{evt.location}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* SoW Section 1 & 3.1: Transparent Demo Integration Source Indicators */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-[#E8E4DC] text-[12px] text-[#646778]">
        <div className="font-semibold text-[#17172B]">
          Enterprise Data Sources <span className="font-normal text-[#76798C]">(Demo dataset — not live connected)</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[
            'SAP ERP · Actuals & HR Master (Demo)',
            'Percipio / eVidyalaya · Completions (Demo)',
            'MS Teams · Virtual Attendance (Demo)',
            'Databricks · Analytics Lake (Demo)',
          ].map((feed) => (
            <span
              key={feed}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#E8E4DC] text-[11.5px] font-medium text-[#4A4D5E]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#0077B6]" />
              {feed}
            </span>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
