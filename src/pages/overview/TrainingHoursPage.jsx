import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, Download, MapPin, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';
import {
  MONTHLY_HOURS_DATA,
  TRAINING_HOURS_BREAKDOWN,
} from '../../data/seedData';
import { downloadCSV } from '../../utils/formatters';

export function TrainingHoursPage() {
  const { entityFilter } = usePortal();
  const [categoryFilter, setCategoryFilter] = useState('All');

  const factor = entityFilter === 'Adani Realty' ? 0.72 : entityFilter === 'NMDPL' ? 0.28 : 1;

  const monthlySeries = useMemo(
    () =>
      MONTHLY_HOURS_DATA.map((m) => ({
        month: m.month,
        adaniRealty: m.adaniRealty,
        nmdpl: m.nmdpl,
        total:
          entityFilter === 'Adani Realty'
            ? m.adaniRealty
            : entityFilter === 'NMDPL'
            ? m.nmdpl
            : m.adaniRealty + m.nmdpl,
      })),
    [entityFilter]
  );

  const categoryData = useMemo(
    () =>
      TRAINING_HOURS_BREAKDOWN.byCategory.map((c) => ({
        ...c,
        hours: Math.round(c.hours * factor),
        participants: Math.round(c.participants * factor),
      })),
    [factor]
  );

  const locations = useMemo(
    () =>
      TRAINING_HOURS_BREAKDOWN.byLocation.filter(
        (l) => entityFilter === 'All' || l.entity === entityFilter
      ),
    [entityFilter]
  );

  const programs = useMemo(
    () =>
      TRAINING_HOURS_BREAKDOWN.byProgram.filter(
        (p) =>
          (entityFilter === 'All' || p.entity === 'All' || p.entity === entityFilter) &&
          (categoryFilter === 'All' || p.category === categoryFilter)
      ),
    [entityFilter, categoryFilter]
  );

  const totalHours = monthlySeries.reduce((sum, r) => sum + r.total, 0);
  const totalParticipants = categoryData.reduce((sum, c) => sum + c.participants, 0);

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="HOURS & PARTICIPATION"
        title="Training Hours"
        subtitle="Monthly, category, entity, location and programme-wise training hours from Attendance and Percipio."
        rightContent={
          <button
            type="button"
            onClick={() => {
              downloadCSV('adani-training-hours.csv', programs);
              toast.success('Training Hours breakdown exported');
            }}
            className="h-10 px-5 rounded-full bg-white border border-[#DEDAD0] hover:bg-[#FAF8F4] text-[13px] font-semibold text-[#17172B] inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#646778]" />
            Export Hours
          </button>
        }
      />

      {/* Top KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Card animate>
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            <span>TOTAL LEARNING HOURS</span>
            <Clock className="w-4 h-4 text-[#0077B6]" />
          </div>
          <div className="mt-2 text-[30px] font-bold text-[#17172B]">
            <AnimatedCounter value={totalHours} />
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">Across {entityFilter === 'All' ? 'both entities' : entityFilter}</div>
        </Card>

        <Card animate>
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            <span>PARTICIPANT SEATINGS</span>
            <Users className="w-4 h-4 text-[#643B94]" />
          </div>
          <div className="mt-2 text-[30px] font-bold text-[#17172B]">
            <AnimatedCounter value={totalParticipants} />
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">Validated attendance logs</div>
        </Card>

        <Card animate>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            ADANI REALTY SHARE
          </div>
          <div className="mt-2 text-[30px] font-bold text-[#17172B]">
            <AnimatedCounter value={13280} /> h
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">72% of group hours</div>
        </Card>

        <Card animate>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            NMDPL SHARE
          </div>
          <div className="mt-2 text-[30px] font-bold text-[#17172B]">
            <AnimatedCounter value={5140} /> h
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">28% of group hours</div>
        </Card>
      </div>

      {/* Charts: Monthly Trend + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <Card animate className="lg:col-span-6">
          <CardHeader
            eyebrow="ENTITY TREND"
            title="Monthly Training Hours"
            subtitle="Adani Realty vs NMDPL monthly delivery volume"
          />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries}>
                <defs>
                  <linearGradient id="realtyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0077B6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0077B6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="nmdplGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#BC205B" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#BC205B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }} />
                {(entityFilter === 'All' || entityFilter === 'Adani Realty') && (
                  <Area type="monotone" dataKey="adaniRealty" name="Adani Realty" stroke="#0077B6" strokeWidth={2.5} fill="url(#realtyGrad)" />
                )}
                {(entityFilter === 'All' || entityFilter === 'NMDPL') && (
                  <Area type="monotone" dataKey="nmdpl" name="NMDPL" stroke="#BC205B" strokeWidth={2.5} fill="url(#nmdplGrad)" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card animate className="lg:col-span-6">
          <CardHeader
            eyebrow="CATEGORY SPLIT"
            title="Category-wise Training Hours"
            subtitle="Hours logged by course category"
          />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EFECE6" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={140} axisLine={false} tickLine={false} tick={{ fill: '#17172B', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }} />
                <Bar dataKey="hours" name="Hours" fill="#643B94" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Location-wise + Programme-wise */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card animate className="lg:col-span-5">
          <CardHeader
            eyebrow="LOCATIONS"
            title="Location-wise Hours"
            subtitle="Site & corporate training hubs"
            action={<MapPin className="w-4 h-4 text-[#76798C]" />}
          />
          <div className="space-y-3">
            {locations.map((loc) => (
              <div key={loc.location} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6] flex items-center justify-between gap-3">
                <div>
                  <div className="text-[13.5px] font-bold text-[#17172B]">{loc.location}</div>
                  <div className="text-[12px] text-[#646778]">
                    {loc.entity} · {loc.programs} programmes · {loc.participants} participants
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[15px] font-bold text-[#17172B] tabular-nums">
                    {loc.hours.toLocaleString('en-IN')} h
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-[16px] font-bold text-[#17172B]">Programme-wise Hours &amp; Participants</h3>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'EHS', 'Leadership', 'Engineering', 'Digital', 'Commercial', 'Compliance'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold border transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#17172B] text-white border-[#17172B]'
                      : 'bg-white text-[#4A4D5E] border-[#DEDAD0] hover:bg-[#FAF8F4]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <DataTable
            keyField="courseId"
            pageSize={6}
            data={programs}
            columns={[
              {
                key: 'courseId',
                label: 'Course ID',
                sortable: true,
                render: (r) => <span className="font-bold text-[#0077B6]">{r.courseId}</span>,
              },
              { key: 'name', label: 'Programme', sortable: true, render: (r) => <span className="font-semibold">{r.name}</span> },
              { key: 'category', label: 'Category', render: (r) => <Badge tone="neutral">{r.category}</Badge> },
              { key: 'participants', label: 'Participants', sortable: true, align: 'right', render: (r) => <span className="tabular-nums">{r.participants}</span> },
              { key: 'hours', label: 'Total Hours', sortable: true, align: 'right', render: (r) => <span className="font-bold tabular-nums">{r.hours.toLocaleString('en-IN')} h</span> },
            ]}
          />
        </div>
      </div>
    </PageWrapper>
  );
}
