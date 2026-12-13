import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet, Plus, Search, Edit3, Power, ArrowRight, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/DataTable';
import { usePortal } from '../../context/PortalContext';
import { COURSE_CATEGORY_MAP, EXTERNAL_TRAINERS } from '../../data/seedData';
import { downloadCSV } from '../../utils/formatters';

const CATEGORIES = ['All', 'EHS', 'Leadership', 'Digital', 'Commercial', 'Engineering', 'Compliance'];

const EMPTY_FORM = {
  id: '',
  name: '',
  category: 'EHS',
  subcategory: COURSE_CATEGORY_MAP.EHS[0],
  trainerType: 'External',
  trainerName: EXTERNAL_TRAINERS[0],
  source: 'Workshop',
  trainingType: 'Technical',
  durationHours: 4,
  entity: 'All',
  description: '',
};

const SAMPLE_COURSE_CSV = `id,name,category,subcategory,trainerType,trainerName,source,trainingType,durationHours,entity
SAF305,Excavation & Trenching Safety,EHS,Site Safety,External,SafeBuild Academy,Workshop,Technical,4,All
DIG410,AI Copilot for Project Controls,Digital,AI & Automation,Internal,A. Shah,Teams Meeting,Technical,3,Adani Realty`;

export function TrainingMasterPage() {
  const { courses, addCourse, importCourses, updateCourse, toggleCourseStatus, entityFilter } = usePortal();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const [importOpen, setImportOpen] = useState(false);
  const [importCsv, setImportCsv] = useState(SAMPLE_COURSE_CSV);
  const [importResult, setImportResult] = useState(null);

  const entityScopedCourses = useMemo(
    () =>
      courses.filter(
        (c) => entityFilter === 'All' || c.entity === 'All' || c.entity === entityFilter
      ),
    [courses, entityFilter]
  );

  const categoryCounts = useMemo(() => {
    const counts = { All: entityScopedCourses.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = entityScopedCourses.filter((c) => c.category === cat).length;
    });
    return counts;
  }, [entityScopedCourses]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entityScopedCourses.filter((c) => {
      const matchCat = selectedCategory === 'All' || c.category === selectedCategory;
      const matchSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.trainerName.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [entityScopedCourses, selectedCategory, search]);

  const selectedCourse =
    courses.find((c) => c.id === selectedCourseId) || filteredCourses[0] || null;

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingId(course.id);
    setForm({
      id: course.id,
      name: course.name,
      category: course.category,
      subcategory: course.subcategory,
      trainerType: course.trainerType,
      trainerName: course.trainerName,
      source: course.source,
      trainingType: course.trainingType,
      durationHours: course.durationHours,
      entity: course.entity || 'All',
      description: course.description || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleCategoryChange = (cat) => {
    const subs = COURSE_CATEGORY_MAP[cat] || ['General'];
    setForm((prev) => ({ ...prev, category: cat, subcategory: subs[0] }));
  };

  const handleTrainerTypeChange = (tType) => {
    setForm((prev) => ({
      ...prev,
      trainerType: tType,
      trainerName: tType === 'External' ? EXTERNAL_TRAINERS[0] : '',
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.trainerName.trim()) {
      setFormError('Course ID, Course Name and Trainer Name are required.');
      return;
    }
    if (!/^[A-Za-z0-9_-]{3,16}$/.test(form.id.trim())) {
      setFormError('Course ID must be alphanumeric (3–16 characters, e.g. SAF101).');
      return;
    }

    if (editingId) {
      updateCourse(editingId, {
        name: form.name.trim(),
        category: form.category,
        subcategory: form.subcategory,
        trainerType: form.trainerType,
        trainerName: form.trainerName.trim(),
        source: form.source,
        trainingType: form.trainingType,
        durationHours: Number(form.durationHours) || 4,
        entity: form.entity,
        description: form.description.trim(),
      });
      setModalOpen(false);
    } else {
      const ok = addCourse({
        ...form,
        durationHours: Number(form.durationHours) || 4,
      });
      if (ok) {
        setSelectedCourseId(form.id.trim().toUpperCase());
        setModalOpen(false);
      }
    }
  };

  const handleExportMaster = () => {
    downloadCSV(
      'adani-training-master.csv',
      filteredCourses.map((c) => ({
        CourseID: c.id,
        CourseName: c.name,
        Category: c.category,
        Subcategory: c.subcategory,
        TrainingType: c.trainingType,
        TrainerType: c.trainerType,
        TrainerName: c.trainerName,
        Source: c.source,
        DurationHours: c.durationHours,
        Status: c.status,
        Version: `v${c.version}`,
      }))
    );
    toast.success('Training Master exported');
  };

  const handleDownloadCourseTemplate = () => {
    downloadCSV('adani-training-master-template.csv', [
      {
        id: 'SAF305',
        name: 'Excavation & Trenching Safety',
        category: 'EHS',
        subcategory: 'Site Safety',
        trainerType: 'External',
        trainerName: 'SafeBuild Academy',
        source: 'Workshop',
        trainingType: 'Technical',
        durationHours: 4,
        entity: 'All',
      },
    ]);
    toast.success('Training Master import template downloaded');
  };

  const handleRunCourseImport = () => {
    const lines = importCsv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      toast.error('Provide header row and at least one course row');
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
    setImportResult(importCourses(rows));
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="TRAINING OPERATIONS"
        title="Training Master"
        subtitle="One record per course. Course IDs are unique, and courses are switched off rather than deleted."
        rightContent={
          <>
            <Button variant="secondary" onClick={() => { setImportResult(null); setImportOpen(true); }}>
              <Upload className="w-4 h-4 text-[#646778]" />
              Import from Excel
            </Button>
            <Button variant="secondary" onClick={handleExportMaster}>
              <FileSpreadsheet className="w-4 h-4 text-[#646778]" />
              Export
            </Button>
            <Button variant="primary" onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              New course
            </Button>
          </>
        }
      />

      {/* Search + Category Pill Filter Bar (matches Figma Screenshot 200543) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
        <div className="w-full lg:w-72">
          <label className="block text-[11.5px] font-medium text-[#646778] mb-1.5">
            Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#8B8E9F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Course ID or course name"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DEDAD0] text-[13px] text-[#17172B] placeholder:text-[#8B8E9F] focus:outline-none focus:border-[#0077B6]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#17172B] text-white border-[#17172B]'
                    : 'bg-white text-[#4A4D5E] border-[#DEDAD0] hover:bg-[#FAF8F4]'
                }`}
              >
                {cat} · {categoryCounts[cat] ?? 0}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Course Table + Right Selected Course Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          <DataTable
            keyField="id"
            selectedKey={selectedCourse?.id}
            onRowClick={(row) => setSelectedCourseId(row.id)}
            pageSize={7}
            data={filteredCourses}
            columns={[
              {
                key: 'id',
                label: 'COURSE ID',
                sortable: true,
                render: (row, isSel) => (
                  <span className={`font-bold tabular-nums ${isSel ? 'text-[#0077B6]' : 'text-[#17172B]'}`}>
                    {row.id}
                  </span>
                ),
              },
              {
                key: 'name',
                label: 'COURSE',
                sortable: true,
                render: (row) => (
                  <div>
                    <div className="font-semibold text-[#17172B]">{row.name}</div>
                    <div className="text-[12px] text-[#646778]">
                      {row.category} / {row.subcategory} · {row.trainerName}
                    </div>
                  </div>
                ),
              },
              {
                key: 'trainingType',
                label: 'TYPE',
                sortable: true,
                render: (row) => <span className="text-[#4A4D5E]">{row.trainingType}</span>,
              },
              {
                key: 'source',
                label: 'SOURCE',
                sortable: true,
                render: (row) => <span className="text-[#4A4D5E]">{row.source}</span>,
              },
              {
                key: 'status',
                label: 'STATUS',
                sortable: true,
                render: (row) => <Badge tone={statusToTone(row.status)}>{row.status}</Badge>,
              },
            ]}
          />
        </div>

        {/* Right Panel: Selected Course Details & Version History */}
        <div className="lg:col-span-4">
          {selectedCourse && (
            <Card animate>
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0077B6]">
                SELECTED COURSE · {selectedCourse.id}
              </div>
              <h2 className="mt-1.5 text-[24px] font-bold text-[#17172B] tracking-[-0.02em] leading-tight">
                {selectedCourse.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone={statusToTone(selectedCourse.status)}>{selectedCourse.status}</Badge>
                <Badge tone="neutral">{selectedCourse.trainingType}</Badge>
                <Badge tone="purple">Version {selectedCourse.version}</Badge>
              </div>

              {selectedCourse.description && (
                <p className="mt-3 text-[12.5px] text-[#646778] leading-relaxed">
                  {selectedCourse.description}
                </p>
              )}

              <div className="mt-5 divide-y divide-[#F1EFE9] border-t border-b border-[#F1EFE9]">
                <div className="py-3 flex items-center justify-between text-[13px]">
                  <span className="text-[#76798C]">Category</span>
                  <span className="font-semibold text-[#17172B]">
                    {selectedCourse.category} / {selectedCourse.subcategory}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-[13px]">
                  <span className="text-[#76798C]">Trainer</span>
                  <span className="font-semibold text-[#17172B]">
                    {selectedCourse.trainerName} ({selectedCourse.trainerType})
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-[13px]">
                  <span className="text-[#76798C]">Source</span>
                  <span className="font-semibold text-[#17172B]">{selectedCourse.source}</span>
                </div>
                <div className="py-3 flex items-center justify-between text-[13px]">
                  <span className="text-[#76798C]">Duration</span>
                  <span className="font-semibold text-[#17172B]">{selectedCourse.durationHours} hours</span>
                </div>
                <div className="py-3 flex items-center justify-between text-[13px]">
                  <span className="text-[#76798C]">Used in</span>
                  <span className="font-semibold text-[#17172B]">
                    {selectedCourse.usedInCount} learning needs
                  </span>
                </div>
              </div>

              {/* Version History */}
              <div className="mt-5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C] mb-3">
                  VERSION HISTORY
                </div>
                <div className="space-y-3">
                  {(selectedCourse.versionHistory || []).map((v, idx) => (
                    <div key={v.version} className="flex items-start gap-2.5">
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          idx === 0 ? 'bg-[#643B94]' : 'bg-[#CFCAC0]'
                        }`}
                      />
                      <div>
                        <div className="text-[12.5px] font-bold text-[#17172B]">
                          {v.version} · {v.date}
                        </div>
                        <div className="text-[12px] text-[#646778]">{v.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 pt-4 border-t border-[#EFECE6] flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => openEditModal(selectedCourse)}>
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant={selectedCourse.status === 'Active' ? 'danger' : 'secondary'}
                  onClick={() => toggleCourseStatus(selectedCourse.id)}
                >
                  <Power className="w-3.5 h-3.5" />
                  {selectedCourse.status === 'Active' ? 'Deactivate' : 'Activate'}
                </Button>
                {selectedCourse.status === 'Active' && (
                  <Button
                    size="sm"
                    variant="gradient"
                    onClick={() => navigate(`/training/learning-needs?courseId=${selectedCourse.id}`)}
                  >
                    Generate Need
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Add / Edit Course Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit Course · ${editingId}` : 'Add New Course to Training Master'}
        subtitle="Unique alphanumeric Course ID acts as the primary key across Needs, Readiness & Attendance."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingId ? 'Save Changes' : 'Create Course'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-[#FCEBED] border border-[#F5CBD4] text-[12.5px] font-medium text-[#B8224A]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Course ID *
              </label>
              <input
                type="text"
                disabled={Boolean(editingId)}
                value={form.id}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value.toUpperCase() }))}
                placeholder="e.g. SAF202"
                className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13.5px] font-semibold uppercase disabled:bg-[#F4F3F0] disabled:text-[#76798C] focus:outline-none focus:border-[#0077B6]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Course Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Tower Crane Rigging & Safety"
                className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13.5px] focus:outline-none focus:border-[#0077B6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Course Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white focus:outline-none focus:border-[#0077B6]"
              >
                {Object.keys(COURSE_CATEGORY_MAP).map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Course Subcategory *
              </label>
              <select
                value={form.subcategory}
                onChange={(e) => setForm((p) => ({ ...p, subcategory: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white focus:outline-none focus:border-[#0077B6]"
              >
                {(COURSE_CATEGORY_MAP[form.category] || []).map((sub) => (
                  <option key={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Training Type *
              </label>
              <select
                value={form.trainingType}
                onChange={(e) => setForm((p) => ({ ...p, trainingType: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white focus:outline-none focus:border-[#0077B6]"
              >
                <option>Technical</option>
                <option>Behavioural</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Trainer Type *
              </label>
              <div className="grid grid-cols-2 gap-1 bg-[#F2EFE9] p-1 rounded-xl">
                {['External', 'Internal'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTrainerTypeChange(t)}
                    className={`py-1.5 rounded-lg text-[12.5px] font-semibold cursor-pointer ${
                      form.trainerType === t ? 'bg-white text-[#17172B] shadow-xs' : 'text-[#646778]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                {form.trainerType === 'External' ? 'Trainer Name (Approved Vendor) *' : 'Trainer Name (Internal Free Text) *'}
              </label>
              {form.trainerType === 'External' ? (
                <select
                  value={form.trainerName}
                  onChange={(e) => setForm((p) => ({ ...p, trainerName: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white focus:outline-none focus:border-[#0077B6]"
                >
                  {EXTERNAL_TRAINERS.map((tr) => (
                    <option key={tr}>{tr}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.trainerName}
                  onChange={(e) => setForm((p) => ({ ...p, trainerName: e.target.value }))}
                  placeholder="Enter internal trainer name"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Training Source *
              </label>
              <select
                value={form.source}
                onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white focus:outline-none focus:border-[#0077B6]"
              >
                <option>Workshop</option>
                <option>Teams Meeting</option>
                <option>eVidyalaya</option>
                <option>YouTube</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Duration (hours)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={form.durationHours}
                onChange={(e) => setForm((p) => ({ ...p, durationHours: e.target.value }))}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Entity Scope
              </label>
              <select
                value={form.entity}
                onChange={(e) => setForm((p) => ({ ...p, entity: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white focus:outline-none focus:border-[#0077B6]"
              >
                <option value="All">All (Adani Realty &amp; NMDPL)</option>
                <option value="Adani Realty">Adani Realty</option>
                <option value="NMDPL">NMDPL</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
              Course Summary
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Brief overview of learning objectives..."
              className="w-full p-3 rounded-xl border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
            />
          </div>
        </form>
      </Modal>

      {/* Bulk Import Courses Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Courses from Excel / CSV"
        subtitle="Prevents duplicate Course IDs (TM-08) and validates Training Type and Source."
        footer={
          <>
            <Button variant="secondary" onClick={handleDownloadCourseTemplate}>
              <FileSpreadsheet className="w-4 h-4" />
              Download Template
            </Button>
            <Button variant="primary" onClick={handleRunCourseImport}>
              Validate &amp; Import
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <textarea
            rows={6}
            value={importCsv}
            onChange={(e) => setImportCsv(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#DEDAD0] font-mono text-[12px] bg-[#FAF9F6]"
          />
          {importResult && (
            <div className="space-y-2">
              {importResult.acceptedCount > 0 && (
                <div className="p-3 rounded-xl bg-[#E7F6EC] border border-[#CDEBD6] text-[12.5px] font-semibold text-[#1D7A42] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Imported {importResult.acceptedCount} new course(s).
                </div>
              )}
              {importResult.errors.length > 0 && (
                <div className="p-3 rounded-xl bg-[#FCEBED] border border-[#F6CED6] text-[12px] text-[#B8224A] space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Validation Issues ({importResult.errors.length})
                  </div>
                  {importResult.errors.map((err, idx) => (
                    <div key={idx}>• {err}</div>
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
