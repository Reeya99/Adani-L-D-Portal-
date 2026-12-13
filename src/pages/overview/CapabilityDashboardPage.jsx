import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Layers, TrendingUp, AlertCircle, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';
import {
  CAPABILITY_PILLARS_DATA,
  LEADERSHIP_PIPELINE,
  SKILL_GAP_RANKING,
} from '../../data/seedData';

export function CapabilityDashboardPage() {
  const { entityFilter } = usePortal();
  const [selectedPillar, setSelectedPillar] = useState('All');

  const filteredGaps = SKILL_GAP_RANKING.filter(
    (g) => selectedPillar === 'All' || g.pillar === selectedPillar
  );

  const chartData = CAPABILITY_PILLARS_DATA.map((p) => {
    const pct = entityFilter === 'All' ? p.coveragePct : p.entityBreakdown[entityFilter] || p.coveragePct;
    const target = entityFilter === 'All' ? p.target : entityFilter === 'Adani Realty' ? Math.round(p.target * 0.72) : Math.round(p.target * 0.28);
    const covered = Math.round((target * pct) / 100);
    return {
      pillar: p.pillar,
      Target: target,
      Covered: covered,
      coveragePct: pct,
    };
  });

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="CAPABILITY ARCHITECTURE"
        title="Capability Dashboard"
        subtitle={`Target vs covered employees, skill gap ranking and leadership bench readiness (${entityFilter === 'All' ? 'Adani Realty & NMDPL' : entityFilter}).`}
        rightContent={
          <div className="inline-flex items-center gap-1 bg-white border border-[#DEDAD0] rounded-full p-1">
            {['All', 'Functional', 'Leadership', 'Digital'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setSelectedPillar(p)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  selectedPillar === p
                    ? 'bg-[#17172B] text-white'
                    : 'text-[#646778] hover:text-[#17172B]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        }
      />

      {/* Three Pillar Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
        {CAPABILITY_PILLARS_DATA.map((p) => {
          const pct = entityFilter === 'All' ? p.coveragePct : p.entityBreakdown[entityFilter] || p.coveragePct;
          const isHighlighted = selectedPillar === p.pillar;
          return (
            <Card
              key={p.pillar}
              hoverable
              animate
              onClick={() => setSelectedPillar((prev) => (prev === p.pillar ? 'All' : p.pillar))}
              className={`cursor-pointer ${isHighlighted ? 'ring-2 ring-[#0077B6]' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                    {p.pillar} Pillar
                  </div>
                  <div className="mt-2 text-[34px] font-extrabold text-[#17172B] leading-none">
                    <AnimatedCounter value={pct} suffix="%" />
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#F5F3EF] border border-[#E8E4DC] flex items-center justify-center text-[#17172B]">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-2 text-[12.5px] text-[#646778]">{p.subtitle}</p>
              <div className="mt-4 w-full h-2 rounded-full bg-[#EFECE6] overflow-hidden">
                <div
                  className="h-full rounded-full adani-gradient-horizontal transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[12px]">
                <span className="text-[#646778]">
                  Covered: <strong className="text-[#17172B]">{p.covered}</strong> / {p.target}
                </span>
                <Badge tone={p.gapScore > 22 ? 'amber' : 'green'}>Gap index {p.gapScore}%</Badge>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Target vs Covered Chart + Leadership Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <Card animate className="lg:col-span-6">
          <CardHeader
            eyebrow="POPULATION COVERAGE"
            title="Target vs Covered Employees"
            subtitle="Employee headcount mapped to mandatory & role capability tracks"
            action={<Users className="w-4 h-4 text-[#76798C]" />}
          />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis dataKey="pillar" axisLine={false} tickLine={false} tick={{ fill: '#4A4D5E', fontSize: 12.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#F5F3EF' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Target" fill="#DEDAD0" radius={[6, 6, 0, 0]} barSize={28} />
                <Bar dataKey="Covered" fill="#0077B6" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card animate className="lg:col-span-6">
          <CardHeader
            eyebrow="SUCCESSION & BENCH"
            title="Leadership Pipeline Readiness"
            subtitle="Succession bench readiness across managerial bands"
            action={<TrendingUp className="w-4 h-4 text-[#0077B6]" />}
          />
          <div className="space-y-4">
            {LEADERSHIP_PIPELINE.map((row) => (
              <div key={row.band} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[13.5px] font-bold text-[#17172B]">{row.band}</span>
                  <span className="text-[13px] font-bold text-[#17172B] tabular-nums">
                    {row.readinessPct}% Ready
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#E8E4DC] overflow-hidden flex">
                  <div
                    className="h-full bg-[#1D7A42]"
                    style={{ width: `${(row.readyNow / (row.readyNow + row.ready1Yr + row.developing)) * 100}%` }}
                    title={`Ready Now: ${row.readyNow}`}
                  />
                  <div
                    className="h-full bg-[#0077B6]"
                    style={{ width: `${(row.ready1Yr / (row.readyNow + row.ready1Yr + row.developing)) * 100}%` }}
                    title={`Ready in 1 Yr: ${row.ready1Yr}`}
                  />
                  <div
                    className="h-full bg-[#E0A84B]"
                    style={{ width: `${(row.developing / (row.readyNow + row.ready1Yr + row.developing)) * 100}%` }}
                    title={`Developing: ${row.developing}`}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-[11.5px] text-[#646778]">
                  <span><strong className="text-[#1D7A42]">{row.readyNow}</strong> Ready now</span>
                  <span><strong className="text-[#0077B6]">{row.ready1Yr}</strong> Ready in 12m</span>
                  <span><strong className="text-[#A86200]">{row.developing}</strong> Developing</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Skill Gap Ranking Table */}
      <Card animate>
        <CardHeader
          eyebrow="SKILL GAP ANALYSIS"
          title="Priority Capability Gaps"
          subtitle="Ranked by proficiency deficit (Required vs Current on 5-point scale)"
          action={<AlertCircle className="w-4 h-4 text-[#A86200]" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFECE6]">
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Capability / Skill</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Pillar</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Target Role</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Required</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Current</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Gap</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFE9]">
              {filteredGaps.map((g) => (
                <tr key={g.skill} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 px-4 text-[13.5px] font-semibold text-[#17172B]">{g.skill}</td>
                  <td className="py-3.5 px-4"><Badge tone="blue">{g.pillar}</Badge></td>
                  <td className="py-3.5 px-4 text-[13px] text-[#4A4D5E]">{g.targetRole}</td>
                  <td className="py-3.5 px-4 text-[13px] font-semibold tabular-nums">{g.required.toFixed(1)}</td>
                  <td className="py-3.5 px-4 text-[13px] text-[#4A4D5E] tabular-nums">{g.current.toFixed(1)}</td>
                  <td className="py-3.5 px-4 text-[13px] font-bold text-[#B8224A] tabular-nums">-{g.gap.toFixed(1)}</td>
                  <td className="py-3.5 px-4">
                    <Badge tone={g.priority === 'High' ? 'red' : 'amber'}>{g.priority}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </PageWrapper>
  );
}
