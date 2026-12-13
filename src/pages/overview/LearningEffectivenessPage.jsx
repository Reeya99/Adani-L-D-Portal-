import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, IndianRupee, UserCheck, Plus, Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card, CardHeader } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { usePortal } from '../../context/PortalContext';
import { EFFECTIVENESS_DATA } from '../../data/seedData';
import { downloadCSV } from '../../utils/formatters';

const SAMPLE_EFF_CSV = `courseId,l1,l2,l3,l4Impact,roi,owner
POSH01,4.8,94,89,100% statutory compliance audit,180%,HR Team
DIG205,4.6,86,80,4 hrs/wk BOQ reconciliation saved,165%,Planning COE`;

export function LearningEffectivenessPage() {
  const { kirkpatrick, roiSummary } = EFFECTIVENESS_DATA;
  const {
    effectivenessRecords,
    saveEffectivenessRecord,
    importEffectivenessRows,
    courses,
    permissions,
  } = usePortal();

  const [recordOpen, setRecordOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importCsv, setImportCsv] = useState(SAMPLE_EFF_CSV);
  const [importResult, setImportResult] = useState(null);

  const [form, setForm] = useState({
    courseId: courses[0]?.id || 'SAF101',
    l1: '4.7',
    l2: '88',
    l3: '82',
    l4Impact: '',
    roi: '175%',
    owner: 'HR L&D',
  });

  const handleSaveEvaluation = (e) => {
    e.preventDefault();
    if (!form.l4Impact.trim()) {
      toast.error('Please enter Level 4 Business Impact / KPI');
      return;
    }
    saveEffectivenessRecord(form);
    setRecordOpen(false);
    setForm((p) => ({ ...p, l4Impact: '' }));
  };

  const handleRunImport = () => {
    const lines = importCsv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      toast.error('Provide header row and at least one effectiveness row');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(',').map((v) => v.trim());
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = vals[i] ?? '';
      });
      return obj;
    });
    setImportResult(importEffectivenessRows(rows));
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="KIRKPATRICK EVALUATION & ROI"
        title="Learning Effectiveness"
        subtitle="Level 1 Reaction, Level 2 Learning, Level 3 Behaviour, Level 4 Business Results, Learning ROI & Internal Faculty Utilisation."
        rightContent={
          permissions.canManageCourses && (
            <>
              <Button variant="secondary" onClick={() => { setImportResult(null); setImportOpen(true); }}>
                <Upload className="w-4 h-4 text-[#646778]" />
                Import Excel / CSV
              </Button>
              <Button variant="primary" onClick={() => setRecordOpen(true)}>
                <Plus className="w-4 h-4" />
                Record L1–L4 Evaluation
              </Button>
            </>
          )
        }
      />

      {/* Kirkpatrick L1 - L4 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {kirkpatrick.map((k, idx) => (
          <Card key={k.level} hoverable animate>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0077B6]">
                {k.level} · {k.name}
              </span>
              <Badge tone={statusToTone(k.status)}>{k.status}</Badge>
            </div>
            <div className="text-[30px] font-extrabold text-[#17172B] tracking-tight">
              {k.score}
            </div>
            <p className="mt-1 text-[12.5px] text-[#4A4D5E]">{k.metric}</p>
            <div className="mt-4 w-full h-2 rounded-full bg-[#EFECE6] overflow-hidden">
              <div
                className="h-full rounded-full adani-gradient-horizontal"
                style={{ width: `${k.pct}%`, opacity: 1 - idx * 0.08 }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[#76798C]">Source: {k.source} (Demo Feed)</div>
          </Card>
        ))}
      </div>

      {/* ROI + Faculty Utilisation + Comparison Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <Card animate className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader
              eyebrow="VALUE & EFFICIENCY"
              title="Learning ROI & Faculty Utilisation"
              subtitle="Cost efficiency and internal trainer capacity metrics"
              action={<Award className="w-4 h-4 text-[#BC205B]" />}
            />

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-4 rounded-xl adani-gradient text-white">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/80">
                  LEARNING ROI
                </div>
                <div className="mt-1.5 text-[32px] font-extrabold leading-none">
                  <AnimatedCounter value={roiSummary.learningRoiPct} suffix="%" />
                </div>
                <div className="mt-1 text-[11.5px] text-white/85">Net impact vs SAP spend</div>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E4DC]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                  COST PER HOUR
                </div>
                <div className="mt-1.5 text-[28px] font-bold text-[#17172B] leading-none flex items-center">
                  <IndianRupee className="w-5 h-5 mr-0.5" />
                  <AnimatedCounter value={roiSummary.costPerHour} />
                </div>
                <div className="mt-1 text-[11.5px] text-[#646778]">
                  ₹{roiSummary.costPerLearner.toLocaleString('en-IN')} / learner
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E4DC]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#17172B]">
                  <UserCheck className="w-4 h-4 text-[#0077B6]" />
                  Internal Faculty Utilisation
                </div>
                <span className="text-[14px] font-bold text-[#17172B] tabular-nums">
                  {roiSummary.internalFacultyUtilPct}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#E8E4DC] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0077B6]"
                  style={{ width: `${roiSummary.internalFacultyUtilPct}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[12px] text-[#646778]">
                <span>Internal faculty: {roiSummary.internalFacultyHours.toLocaleString('en-IN')} h</span>
                <span>Total delivered: {roiSummary.totalDeliveredHours.toLocaleString('en-IN')} h</span>
              </div>
            </div>
          </div>
        </Card>

        <Card animate className="lg:col-span-7">
          <CardHeader
            eyebrow="PROGRAMME BENCHMARK"
            title="Level 2 Learning vs Level 3 Behaviour (%)"
            subtitle="Post-assessment scores vs 90-day on-the-job application"
          />
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={effectivenessRecords} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis dataKey="courseId" axisLine={false} tickLine={false} tick={{ fill: '#17172B', fontSize: 12, fontWeight: 600 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#76798C', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8E4DC' }} />
                <Bar dataKey="l2" name="Level 2 Assessment %" fill="#0077B6" radius={[6, 6, 0, 0]} barSize={22} />
                <Bar dataKey="l3" name="Level 3 Behaviour %" fill="#BC205B" radius={[6, 6, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Detailed Programme Effectiveness Register */}
      <DataTable
        keyField="courseId"
        data={effectivenessRecords}
        columns={[
          { key: 'courseId', label: 'Course ID', render: (r) => <span className="font-bold text-[#0077B6]">{r.courseId}</span> },
          { key: 'name', label: 'Programme', render: (r) => <span className="font-semibold text-[#17172B]">{r.name}</span> },
          { key: 'l1', label: 'L1 Reaction', align: 'right', render: (r) => <span className="font-semibold tabular-nums">{r.l1} / 5</span> },
          { key: 'l2', label: 'L2 Learning', align: 'right', render: (r) => <span className="font-semibold tabular-nums">{r.l2}%</span> },
          { key: 'l3', label: 'L3 Behaviour', align: 'right', render: (r) => <span className="font-semibold tabular-nums">{r.l3}%</span> },
          {
            key: 'l4Impact',
            label: 'L4 Business Impact',
            render: (r) => (
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[#17172B]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7A42]" />
                {r.l4Impact}
              </span>
            ),
          },
          { key: 'roi', label: 'ROI', align: 'right', render: (r) => <Badge tone="green">{r.roi}</Badge> },
        ]}
      />

      {/* Record Evaluation Modal */}
      <Modal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        title="Record Kirkpatrick L1–L4 Evaluation"
        subtitle="Capture post-training scores, behaviour transfer and business KPI evidence."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRecordOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveEvaluation}>Save Evaluation</Button>
          </>
        }
      >
        <form onSubmit={handleSaveEvaluation} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Course *</label>
            <select
              value={form.courseId}
              onChange={(e) => setForm((p) => ({ ...p, courseId: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.id} · {c.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">L1 Reaction (/5)</label>
              <input type="number" step="0.1" max="5" min="1" value={form.l1} onChange={(e) => setForm((p) => ({ ...p, l1: e.target.value }))} className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">L2 Learning (%)</label>
              <input type="number" max="100" min="0" value={form.l2} onChange={(e) => setForm((p) => ({ ...p, l2: e.target.value }))} className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">L3 Behaviour (%)</label>
              <input type="number" max="100" min="0" value={form.l3} onChange={(e) => setForm((p) => ({ ...p, l3: e.target.value }))} className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">ROI (%)</label>
              <input type="text" value={form.roi} onChange={(e) => setForm((p) => ({ ...p, roi: e.target.value }))} className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Evaluation Owner</label>
              <input type="text" value={form.owner} onChange={(e) => setForm((p) => ({ ...p, owner: e.target.value }))} className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px]" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">L4 Business Impact / KPI Evidence *</label>
            <input
              type="text"
              value={form.l4Impact}
              onChange={(e) => setForm((p) => ({ ...p, l4Impact: e.target.value }))}
              placeholder="e.g. -18% site rework & faster concrete sign-off"
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>
        </form>
      </Modal>

      {/* Import Effectiveness CSV Modal (Stage 10) */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Effectiveness Records (Excel / CSV)"
        subtitle="Stage 10: Bulk upload Kirkpatrick L1–L4 feedback & KPI results linked to Course ID."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                downloadCSV('adani-effectiveness-template.csv', [
                  { courseId: 'POSH01', l1: 4.8, l2: 94, l3: 89, l4Impact: '100% compliance audit', roi: '180%', owner: 'HR Team' },
                ]);
                toast.success('Effectiveness template downloaded');
              }}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Download Template
            </Button>
            <Button variant="primary" onClick={handleRunImport}>Import Records</Button>
          </>
        }
      >
        <div className="space-y-4">
          <textarea
            rows={5}
            value={importCsv}
            onChange={(e) => setImportCsv(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#DEDAD0] font-mono text-[12px] bg-[#FAF9F6]"
          />
          {importResult && (
            <div className="space-y-2">
              {importResult.acceptedCount > 0 && (
                <div className="p-3 rounded-xl bg-[#E7F6EC] border border-[#CDEBD6] text-[12.5px] font-semibold text-[#1D7A42]">
                  Imported {importResult.acceptedCount} effectiveness record(s).
                </div>
              )}
              {importResult.errors.length > 0 && (
                <div className="p-3 rounded-xl bg-[#FCEBED] border border-[#F6CED6] text-[12px] text-[#B8224A]">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Errors ({importResult.errors.length})
                  </div>
                  {importResult.errors.map((err, i) => <div key={i}>• {err}</div>)}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </PageWrapper>
  );
}
