import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Search, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { usePortal } from '../../context/PortalContext';
import { downloadCSV } from '../../utils/formatters';

const SAMPLE_CSV_PASTE = `employeeId,employeeName,department,entity,courseId,sessionDate,status,hoursCredited
AR-1701,Vikram Joshi,Construction — Projects,Adani Realty,SAF101,2027-01-12,Present,4
NM-2412,Sneha Verma,Urban Infrastructure & Rehab,NMDPL,QA120,2027-01-27,Partially Attended,2`;

export function AttendancePage() {
  const { attendance, courses, updateAttendanceStatus, importAttendanceRows, entityFilter } = usePortal();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');

  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV_PASTE);
  const [importResult, setImportResult] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendance.filter((a) => {
      const matchEntity = entityFilter === 'All' || a.entity === entityFilter;
      const matchStatus = statusFilter === 'All' || a.status === statusFilter;
      const matchCourse = courseFilter === 'All' || a.courseId === courseFilter;
      const matchSearch =
        !q ||
        a.employeeName.toLowerCase().includes(q) ||
        a.employeeId.toLowerCase().includes(q) ||
        a.courseId.toLowerCase().includes(q) ||
        a.courseName.toLowerCase().includes(q);
      return matchEntity && matchStatus && matchCourse && matchSearch;
    });
  }, [attendance, entityFilter, statusFilter, courseFilter, search]);

  const counts = useMemo(() => {
    return {
      present: filtered.filter((r) => r.status === 'Present').length,
      partial: filtered.filter((r) => r.status === 'Partially Attended').length,
      absent: filtered.filter((r) => r.status === 'Absent').length,
    };
  }, [filtered]);

  const handleDownloadTemplate = () => {
    downloadCSV('adani-attendance-import-template.csv', [
      {
        employeeId: 'AR-1701',
        employeeName: 'Employee Full Name',
        department: 'Construction — Projects',
        entity: 'Adani Realty',
        courseId: 'SAF101',
        sessionDate: '2027-01-12',
        status: 'Present',
        hoursCredited: 4,
      },
    ]);
    toast.success('Attendance template downloaded');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCsvText(String(ev.target?.result || ''));
    };
    reader.readAsText(file);
  };

  const handleRunImport = () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      toast.error('Please provide header row and at least one attendance row');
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
    const res = importAttendanceRows(rows);
    setImportResult(res);
  };

  const handleExport = () => {
    downloadCSV('adani-attendance-register.csv', filtered);
    toast.success('Attendance register exported');
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="ATTENDANCE REGISTER"
        title="Attendance"
        subtitle="Participant attendance linked to Course ID foreign key with Excel/CSV validation and export."
        rightContent={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="w-4 h-4 text-[#646778]" />
              Export
            </Button>
            <Button variant="primary" onClick={() => { setImportResult(null); setImportOpen(true); }}>
              <Upload className="w-4 h-4" />
              Import Excel / CSV
            </Button>
          </>
        }
      />

      {/* Quick Summary Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">PRESENT</div>
          <div className="mt-1 text-[26px] font-bold text-[#1D7A42] tabular-nums">{counts.present}</div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">PARTIALLY ATTENDED</div>
          <div className="mt-1 text-[26px] font-bold text-[#A86200] tabular-nums">{counts.partial}</div>
        </Card>
        <Card padding="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">ABSENT</div>
          <div className="mt-1 text-[26px] font-bold text-[#B8224A] tabular-nums">{counts.absent}</div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#8B8E9F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee or Course ID"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
            />
          </div>

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="h-10 px-3.5 rounded-xl bg-white border border-[#DEDAD0] text-[13px] font-medium"
          >
            <option value="All">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} · {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Present', 'Partially Attended', 'Absent'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold border cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#17172B] text-white border-[#17172B]'
                  : 'bg-white text-[#4A4D5E] border-[#DEDAD0] hover:bg-[#FAF8F4]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        keyField="id"
        pageSize={7}
        data={filtered}
        columns={[
          {
            key: 'employeeName',
            label: 'EMPLOYEE',
            sortable: true,
            render: (r) => (
              <div>
                <div className="font-semibold text-[#17172B]">{r.employeeName}</div>
                <div className="text-[12px] text-[#646778]">{r.employeeId} · {r.department}</div>
              </div>
            ),
          },
          {
            key: 'courseId',
            label: 'COURSE ID (FK)',
            sortable: true,
            render: (r) => (
              <div>
                <span className="font-bold text-[#0077B6]">{r.courseId}</span>
                <div className="text-[12px] text-[#646778]">{r.courseName}</div>
              </div>
            ),
          },
          { key: 'sessionDate', label: 'SESSION DATE', sortable: true },
          { key: 'source', label: 'SOURCE', render: (r) => <span className="text-[12.5px] text-[#646778]">{r.source}</span> },
          {
            key: 'hoursCredited',
            label: 'HOURS',
            align: 'right',
            render: (r) => <span className="font-semibold tabular-nums">{r.hoursCredited} h</span>,
          },
          {
            key: 'status',
            label: 'ATTENDANCE STATUS',
            render: (r) => (
              <div className="flex items-center gap-2">
                <Badge tone={statusToTone(r.status)} dot>{r.status}</Badge>
                <select
                  aria-label={`Change status for ${r.employeeName}`}
                  value={r.status}
                  onChange={(e) => {
                    const next = e.target.value;
                    const hrs = next === 'Present' ? 4 : next === 'Partially Attended' ? 2 : 0;
                    updateAttendanceStatus(r.id, next, hrs);
                  }}
                  className="h-7 px-2 rounded-lg border border-[#DEDAD0] bg-white text-[11.5px] font-medium cursor-pointer"
                >
                  <option>Present</option>
                  <option>Partially Attended</option>
                  <option>Absent</option>
                </select>
              </div>
            ),
          },
        ]}
      />

      {/* Excel / CSV Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Attendance (Excel / CSV Template)"
        subtitle="Validates required fields, Course ID existence in Training Master, controlled status values and duplicate rows."
        footer={
          <>
            <Button variant="secondary" onClick={handleDownloadTemplate}>
              <FileSpreadsheet className="w-4 h-4" />
              Download Template
            </Button>
            <Button variant="primary" onClick={handleRunImport}>
              Validate &amp; Import
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[12.5px] font-semibold text-[#17172B]">
              Upload CSV file or edit rows below
            </label>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="text-[12px] text-[#4A4D5E] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border file:border-[#DEDAD0] file:bg-white file:text-[12px] file:font-semibold hover:file:bg-[#FAF8F4]"
            />
          </div>

          <textarea
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#DEDAD0] font-mono text-[12px] bg-[#FAF9F6] focus:outline-none focus:border-[#0077B6]"
          />

          {importResult && (
            <div className="space-y-2">
              {importResult.acceptedCount > 0 && (
                <div className="p-3 rounded-xl bg-[#E7F6EC] border border-[#CDEBD6] text-[12.5px] font-semibold text-[#1D7A42] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Successfully imported {importResult.acceptedCount} record(s).
                </div>
              )}
              {importResult.errors.length > 0 && (
                <div className="p-3 rounded-xl bg-[#FCEBED] border border-[#F6CED6] text-[12px] text-[#B8224A] space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Validation Warnings ({importResult.errors.length})
                  </div>
                  {importResult.errors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </PageWrapper>
  );
}
