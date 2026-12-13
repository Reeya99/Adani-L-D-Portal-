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
import { BookOpen, Monitor, Compass, Users, Wrench, Radio } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';
import { INTERVENTIONS_DATA } from '../../data/seedData';

const ICONS = {
  'Classroom Training': BookOpen,
  'Virtual Training': Monitor,
  Workshops: Wrench,
  Coaching: Compass,
  Mentoring: Users,
  Webinars: Radio,
};

export function LearningInterventionsPage() {
  const { learningNeeds, entityFilter } = usePortal();
  const [selectedMode, setSelectedMode] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  const factor = entityFilter === 'Adani Realty' ? 0.72 : entityFilter === 'NMDPL' ? 0.28 : 1;

  const cardsData = INTERVENTIONS_DATA.map((item) => ({
    ...item,
    programs: Math.max(2, Math.round(item.programs * factor)),
    delivered: Math.max(1, Math.round(item.delivered * factor)),
    upcoming: Math.max(1, Math.round(item.upcoming * factor)),
    learners: Math.max(18, Math.round(item.learners * factor)),
  })).filter((i) => selectedMode === 'All' || i.mode === selectedMode);

  const deliveryRows = learningNeeds.filter(
    (n) =>
      (entityFilter === 'All' || n.entity === 'All' || n.entity === entityFilter) &&
      (selectedMode === 'All' || n.mode === selectedMode)
  );

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="DELIVERY CHANNELS"
        title="Learning Interventions"
        subtitle="Track Classroom, Virtual, Coaching, Mentoring, Workshops and Webinars across delivery stages."
        rightContent={
          <div className="inline-flex items-center gap-1 bg-white border border-[#DEDAD0] rounded-full p-1">
            {['All', 'Offline', 'Online', 'Hybrid'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMode(m)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  selectedMode === m
                    ? 'bg-[#17172B] text-white'
                    : 'text-[#646778] hover:text-[#17172B]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        }
      />

      {/* 6 Intervention Modality Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
        {cardsData.map((item) => {
          const Icon = ICONS[item.type] || BookOpen;
          const pct = Math.round((item.delivered / item.programs) * 100);
          const isSelected = selectedType === item.type;
          return (
            <Card
              key={item.id}
              hoverable
              animate
              onClick={() => setSelectedType((prev) => (prev === item.type ? 'All' : item.type))}
              className={`cursor-pointer ${isSelected ? 'ring-2 ring-[#0077B6]' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: item.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#17172B]">{item.type}</h3>
                    <span className="text-[12px] text-[#646778]">
                      {item.learners.toLocaleString('en-IN')} learners · CSAT {item.avgSatisfaction}/5
                    </span>
                  </div>
                </div>
                <Badge tone={item.mode === 'Online' ? 'purple' : item.mode === 'Offline' ? 'blue' : 'green'}>
                  {item.mode}
                </Badge>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 pt-3 border-t border-[#F1EFE9]">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Total</div>
                  <div className="text-[20px] font-bold text-[#17172B]">
                    <AnimatedCounter value={item.programs} />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Delivered</div>
                  <div className="text-[20px] font-bold text-[#1D7A42]">
                    <AnimatedCounter value={item.delivered} />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Upcoming</div>
                  <div className="text-[20px] font-bold text-[#0077B6]">
                    <AnimatedCounter value={item.upcoming} />
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-[11.5px] text-[#646778] mb-1">
                  <span>Delivery progress</span>
                  <span className="font-bold text-[#17172B]">{pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#EFECE6] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: item.color }} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Chart + Live Delivery Register */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card animate className="lg:col-span-5">
          <CardHeader
            eyebrow="DELIVERY MIX"
            title="Delivered vs Upcoming by Type"
            subtitle="Program counts across all 6 modalities"
          />
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cardsData} margin={{ bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis
                  dataKey="type"
                  tickFormatter={(v) => v.split(' ')[0]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#4A4D5E', fontSize: 11.5 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="delivered" name="Delivered" stackId="a" fill="#0077B6" radius={[0, 0, 4, 4]} barSize={24} />
                <Bar dataKey="upcoming" name="Upcoming" stackId="a" fill="#E0A84B" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-[#17172B]">Programme Delivery Tracker</h3>
            {selectedType !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedType('All')}
                className="text-[12px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
              >
                Clear filter ({selectedType})
              </button>
            )}
          </div>
          <DataTable
            keyField="id"
            pageSize={6}
            data={deliveryRows}
            columns={[
              { key: 'id', label: 'Need ID', render: (r) => <span className="font-bold text-[#0077B6]">{r.id}</span> },
              {
                key: 'courseName',
                label: 'Programme',
                render: (r) => (
                  <div>
                    <div className="font-semibold text-[#17172B]">{r.courseName}</div>
                    <div className="text-[12px] text-[#646778]">{r.source} · {r.department}</div>
                  </div>
                ),
              },
              { key: 'mode', label: 'Mode', render: (r) => <Badge tone={statusToTone(r.mode)}>{r.mode}</Badge> },
              { key: 'targetHeadcount', label: 'Learners', align: 'right', render: (r) => <span className="tabular-nums font-semibold">{r.targetHeadcount}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={statusToTone(r.status)} dot>{r.status}</Badge> },
            ]}
          />
        </div>
      </div>
    </PageWrapper>
  );
}
