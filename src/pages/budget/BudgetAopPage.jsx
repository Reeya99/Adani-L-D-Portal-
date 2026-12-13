import React, { useMemo, useState } from 'react';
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
import { Edit3, Lock, Download, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { usePortal } from '../../context/PortalContext';
import { BUDGET_DATA } from '../../data/seedData';
import { downloadCSV, formatINRCompact } from '../../utils/formatters';

export function BudgetAopPage() {
  const { entityFilter, hrBudgetOverrides, updateHrBudget, permissions } = usePortal();
  const [fy, setFy] = useState(BUDGET_DATA.financialYear);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const entityData = BUDGET_DATA.entities[entityFilter] || BUDGET_DATA.entities.All;
  const hrPlan = hrBudgetOverrides[entityFilter] ?? entityData.hrAnnualBudget;
  const sapActual = entityData.sapActualSpend;
  const availableBalance = Math.max(0, hrPlan - sapActual);
  const utilisationPct = hrPlan > 0 ? Math.round((sapActual / hrPlan) * 100) : 0;

  const [budgetCrInput, setBudgetCrInput] = useState((hrPlan / 10000000).toFixed(2));

  const factor = entityFilter === 'Adani Realty' ? 0.72 : entityFilter === 'NMDPL' ? 0.28 : 1;

  const categoryChartData = useMemo(
    () =>
      BUDGET_DATA.categorySplit.map((c) => ({
        category: c.category.split(' ')[0],
        fullCategory: c.category,
        'HR Plan (₹ L)': Number(((c.hrPlan * factor) / 100000).toFixed(1)),
        'SAP Actual (₹ L)': Number(((c.sapActual * factor) / 100000).toFixed(1)),
      })),
    [factor]
  );

  const invoices = useMemo(
    () =>
      BUDGET_DATA.invoices.filter(
        (inv) => entityFilter === 'All' || inv.entity === entityFilter
      ),
    [entityFilter]
  );

  return (
    <PageWrapper>
      <PageHeader
        eyebrow={`FINANCE & AOP · ${fy}`}
        title="Budget & AOP"
        subtitle="Compare HR Annual L&D Plan against read-only SAP actual expenditure, available balance and invoice register."
        rightContent={
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={fy}
              onChange={(e) => setFy(e.target.value)}
              className="h-10 px-4 rounded-full bg-white border border-[#DEDAD0] text-[13px] font-semibold text-[#17172B]"
            >
              <option>FY 2026–27</option>
              <option>FY 2025–26</option>
            </select>
            {permissions.canEditBudget && (
              <Button
                variant="secondary"
                onClick={() => {
                  setBudgetCrInput((hrPlan / 10000000).toFixed(2));
                  setEditModalOpen(true);
                }}
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit HR Budget
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => {
                downloadCSV('adani-sap-invoice-register.csv', invoices);
                toast.success('Invoice register exported');
              }}
            >
              <Download className="w-3.5 h-3.5" />
              Export Invoices
            </Button>
          </div>
        }
      />

      {/* Top 4 Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Card animate>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
              ANNUAL L&amp;D BUDGET
            </span>
            <Badge tone="blue">HR Plan</Badge>
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#17172B]">{formatINRCompact(hrPlan)}</div>
          <div className="mt-1 text-[12px] text-[#646778]">Approved AOP for {entityFilter === 'All' ? 'Combined' : entityFilter}</div>
        </Card>

        <Card animate>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
              SAP ACTUAL SPEND
            </span>
            <Badge tone="purple">
              <Lock className="w-3 h-3" /> SAP Actual (Read-only)
            </Badge>
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#17172B]">{formatINRCompact(sapActual)}</div>
          <div className="mt-1 text-[12px] text-[#646778]">Demo SAP ledger feed (read-only)</div>
        </Card>

        <Card animate>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            AVAILABLE BALANCE
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#1D7A42]">
            {formatINRCompact(availableBalance)}
          </div>
          <div className="mt-1 text-[12px] text-[#646778]">
            Committed POs: {formatINRCompact(entityData.committedPo)}
          </div>
        </Card>

        <Card animate>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
            BUDGET UTILISATION
          </div>
          <div className="mt-2 text-[30px] font-extrabold text-[#17172B] tabular-nums">{utilisationPct}%</div>
          <div className="mt-3 w-full h-2.5 rounded-full bg-[#EFECE6] overflow-hidden">
            <div className="h-full rounded-full adani-gradient-horizontal" style={{ width: `${Math.min(100, utilisationPct)}%` }} />
          </div>
        </Card>
      </div>

      {/* Category-wise Expenditure Chart + Split Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <Card animate className="lg:col-span-7">
          <CardHeader
            eyebrow="CATEGORY SPLIT (₹ LAKHS)"
            title="HR Plan vs SAP Actual by Category"
            subtitle="Source labels distinguish editable HR Plan from read-only SAP Actuals"
          />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#4A4D5E', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="HR Plan (₹ L)" fill="#DEDAD0" radius={[6, 6, 0, 0]} barSize={22} />
                <Bar dataKey="SAP Actual (₹ L)" fill="#0077B6" radius={[6, 6, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card animate className="lg:col-span-5">
          <CardHeader
            eyebrow="UTILISATION BY TRACK"
            title="Category Expenditure Breakdown"
            subtitle="Actual SAP spend against allocated category budgets"
          />
          <div className="space-y-3">
            {categoryChartData.map((c) => {
              const pct = Math.round((c['SAP Actual (₹ L)'] / Math.max(1, c['HR Plan (₹ L)'])) * 100);
              return (
                <div key={c.fullCategory} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <div className="flex items-center justify-between text-[13px] mb-1.5">
                    <span className="font-semibold text-[#17172B]">{c.fullCategory}</span>
                    <span className="font-bold text-[#17172B] tabular-nums">
                      ₹{c['SAP Actual (₹ L)']} L / ₹{c['HR Plan (₹ L)']} L ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#E8E4DC] overflow-hidden">
                    <div className="h-full rounded-full adani-gradient-horizontal" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Invoice Register */}
      <div className="mb-2 flex items-center gap-2">
        <Receipt className="w-4 h-4 text-[#0077B6]" />
        <h3 className="text-[16px] font-bold text-[#17172B]">SAP Invoice Register (Read-only Demo Data)</h3>
      </div>
      <DataTable
        keyField="id"
        data={invoices}
        columns={[
          { key: 'id', label: 'SAP INVOICE NO', sortable: true, render: (r) => <span className="font-bold text-[#0077B6]">{r.id}</span> },
          { key: 'vendor', label: 'VENDOR / PARTNER', sortable: true, render: (r) => <span className="font-semibold">{r.vendor}</span> },
          { key: 'courseId', label: 'COURSE ID', render: (r) => <Badge tone="neutral">{r.courseId}</Badge> },
          { key: 'category', label: 'CATEGORY' },
          { key: 'entity', label: 'ENTITY' },
          { key: 'date', label: 'POSTING DATE', sortable: true },
          { key: 'amount', label: 'AMOUNT', sortable: true, align: 'right', render: (r) => <span className="font-bold tabular-nums">{formatINRCompact(r.amount)}</span> },
          { key: 'status', label: 'SAP STATUS', render: (r) => <Badge tone="green">{r.status}</Badge> },
        ]}
      />

      {/* Edit HR Plan Budget Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Update HR Annual Budget (${entityFilter === 'All' ? 'Combined' : entityFilter})`}
        subtitle="Only HR Plan is editable in the portal. SAP Actual remains strictly read-only."
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                updateHrBudget(entityFilter, budgetCrInput);
                setEditModalOpen(false);
              }}
            >
              Save HR Budget
            </Button>
          </>
        }
      >
        <div>
          <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
            Annual Budget (₹ Crore)
          </label>
          <input
            type="number"
            step="0.05"
            min="0.1"
            value={budgetCrInput}
            onChange={(e) => setBudgetCrInput(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-[#DEDAD0] text-[14px] font-bold focus:outline-none focus:border-[#0077B6]"
          />
        </div>
      </Modal>
    </PageWrapper>
  );
}
