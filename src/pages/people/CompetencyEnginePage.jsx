import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { ArrowRight, Compass, Layers } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { usePortal } from '../../context/PortalContext';
import { COMPETENCY_MATRIX } from '../../data/seedData';

export function CompetencyEnginePage() {
  const { entityFilter, permissions } = usePortal();
  const navigate = useNavigate();
  const [pillarFilter, setPillarFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');

  const roles = ['All', ...new Set(COMPETENCY_MATRIX.map((c) => c.role))];

  const filtered = useMemo(() => {
    return COMPETENCY_MATRIX.filter(
      (c) =>
        (entityFilter === 'All' || c.entity === 'All' || c.entity === entityFilter) &&
        (pillarFilter === 'All' || c.pillar === pillarFilter) &&
        (roleFilter === 'All' || c.role === roleFilter)
    );
  }, [entityFilter, pillarFilter, roleFilter]);

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="ROLE-TO-SKILL MAPPING"
        title="Competency Engine"
        subtitle="Map roles to competencies, benchmark required vs current proficiency, and link skill gaps to recommended interventions."
        rightContent={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 px-4 rounded-full bg-white border border-[#DEDAD0] text-[13px] font-semibold text-[#17172B]"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Roles' : r}
                </option>
              ))}
            </select>
            <div className="inline-flex items-center bg-white border border-[#DEDAD0] rounded-full p-1">
              {['All', 'Functional', 'Leadership', 'Digital'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPillarFilter(p)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                    pillarFilter === p ? 'bg-[#17172B] text-white' : 'text-[#646778]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {/* Proficiency Comparison Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <Card animate className="lg:col-span-8">
          <CardHeader
            eyebrow="PROFICIENCY BENCHMARK (1–5 SCALE)"
            title="Required vs Current vs Post-Intervention Score"
            subtitle="Calculated from pre-assessment, Percipio skill benchmarks and post-training evaluations"
            action={<Compass className="w-4 h-4 text-[#0077B6]" />}
          />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filtered} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis
                  dataKey="role"
                  tickFormatter={(v) => v.split(' ')[0]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#4A4D5E', fontSize: 12 }}
                />
                <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="requiredLevel" name="Required" fill="#17172B" radius={[4, 4, 0, 0]} barSize={16} />
                <Bar dataKey="currentLevel" name="Current" fill="#E0A84B" radius={[4, 4, 0, 0]} barSize={16} />
                <Bar dataKey="postScore" name="Post-Training" fill="#0077B6" radius={[4, 4, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card animate className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <CardHeader
              eyebrow="CAPABILITY LIFT"
              title="Post-Intervention Impact"
              subtitle="Average proficiency uplift after mapped training"
              action={<Layers className="w-4 h-4 text-[#643B94]" />}
            />
            <div className="space-y-3">
              {filtered.slice(0, 3).map((item) => {
                const uplift = (item.postScore - item.currentLevel).toFixed(1);
                return (
                  <div key={item.id} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                    <div className="flex items-center justify-between text-[13px] font-bold text-[#17172B]">
                      <span>{item.role}</span>
                      <Badge tone="green">+{uplift} uplift</Badge>
                    </div>
                    <div className="text-[12px] text-[#646778] mt-0.5">{item.competency}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#EFECE6] text-[12px] text-[#646778]">
            Syncs with SAP SuccessFactors role architecture &amp; Percipio skill assessments.
          </div>
        </Card>
      </div>

      {/* Competency Matrix Table */}
      <DataTable
        keyField="id"
        data={filtered}
        columns={[
          { key: 'role', label: 'EMPLOYEE ROLE', sortable: true, render: (r) => <span className="font-semibold text-[#17172B]">{r.role}</span> },
          {
            key: 'competency',
            label: 'COMPETENCY',
            render: (r) => (
              <div>
                <div className="font-medium text-[#17172B]">{r.competency}</div>
                <div className="text-[11.5px] text-[#646778]">{r.pillar} Pillar · {r.entity}</div>
              </div>
            ),
          },
          { key: 'requiredLevel', label: 'REQUIRED', align: 'right', render: (r) => <span className="font-semibold tabular-nums">{r.requiredLevel.toFixed(1)}</span> },
          { key: 'currentLevel', label: 'CURRENT', align: 'right', render: (r) => <span className="tabular-nums">{r.currentLevel.toFixed(1)}</span> },
          {
            key: 'gap',
            label: 'SKILL GAP',
            sortable: true,
            align: 'right',
            render: (r) => (
              <Badge tone={r.gap >= 1.2 ? 'red' : 'amber'}>-{r.gap.toFixed(1)}</Badge>
            ),
          },
          {
            key: 'postScore',
            label: 'POST-TRAINING',
            align: 'right',
            render: (r) => <span className="font-bold text-[#1D7A42] tabular-nums">{r.postScore.toFixed(1)}</span>,
          },
          {
            key: 'intervention',
            label: 'RECOMMENDED INTERVENTION',
            render: (r) => {
              const cId = r.intervention.split('·')[0].trim();
              if (!permissions.canManageNeeds) {
                return <span className="text-[12.5px] font-medium text-[#4A4D5E]">{r.intervention}</span>;
              }
              return (
                <button
                  type="button"
                  onClick={() => navigate(`/training/learning-needs?courseId=${cId}`)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
                >
                  {r.intervention}
                  <ArrowRight className="w-3 h-3" />
                </button>
              );
            },
          },
        ]}
      />
    </PageWrapper>
  );
}
