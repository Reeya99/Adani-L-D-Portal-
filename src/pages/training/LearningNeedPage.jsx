import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Plus, ArrowRight, CheckCircle2, Mail, List, Video, Archive } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { usePortal } from '../../context/PortalContext';
import { DEPARTMENTS } from '../../data/seedData';
import { downloadCSV } from '../../utils/formatters';

const AUDIENCE_CATEGORIES = [
  {
    id: 'Mandatory for All',
    title: 'Mandatory for all',
    desc: 'Email has the link, date and venue. No form.',
    accent: 'bg-[#0077B6]',
  },
  {
    id: 'Mandatory Role Based',
    title: 'Mandatory, role based',
    desc: 'Email has a nomination form with locked details.',
    accent: 'bg-[#643B94]',
  },
  {
    id: 'Non-Mandatory',
    title: 'Optional',
    desc: 'People can accept or decline.',
    accent: 'bg-[#BC205B]',
  },
];

export function LearningNeedPage() {
  const { courses, learningNeeds, createLearningNeed, closeLearningNeed } = usePortal();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCourseId = searchParams.get('courseId');

  const activeCourses = useMemo(
    () => courses.filter((c) => c.status === 'Active'),
    [courses]
  );

  const defaultCourse =
    activeCourses.find((c) => c.id === initialCourseId) || activeCourses[0];

  const [viewMode, setViewMode] = useState('create'); // 'create' | 'register'
  const [step, setStep] = useState(1); // 1 Details, 2 Preview, 3 Broadcast

  const [selectedCourseId, setSelectedCourseId] = useState(defaultCourse?.id || '');
  const [audienceCategory, setAudienceCategory] = useState('Mandatory for All');
  const [departmentName, setDepartmentName] = useState(DEPARTMENTS[0].name);
  const [mode, setMode] = useState('Offline');
  const [slots, setSlots] = useState([
    {
      id: 's1',
      date: '2027-01-12',
      dayLabel: 'Tuesday, 10:00 – 14:00',
      venue: 'Shantigram Training Centre, Hall A',
      seats: 160,
    },
    {
      id: 's2',
      date: '2027-01-19',
      dayLabel: 'Tuesday, 10:00 – 14:00',
      venue: 'Shantigram Training Centre, Hall A',
      seats: 160,
    },
  ]);

  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [newSlot, setNewSlot] = useState({
    date: '2027-01-26',
    timeRange: '10:00 – 14:00',
    venue: 'Shantigram Training Centre, Hall B',
    seats: 60,
  });
  const [generatedNeed, setGeneratedNeed] = useState(null);

  const selectedCourse =
    activeCourses.find((c) => c.id === selectedCourseId) || activeCourses[0];
  const selectedDept =
    DEPARTMENTS.find((d) => d.name === departmentName) || DEPARTMENTS[0];

  const previewId = generatedNeed?.id || `LN-2026-0${149 + learningNeeds.length}`;
  const totalSeats = slots.reduce((s, sl) => s + Number(sl.seats || 0), 0);
  const capacityPct = totalSeats > 0 ? Math.min(100, Math.round((selectedDept.headcount / totalSeats) * 100)) : 0;

  const handleAddSlot = () => {
    if (!newSlot.date || !newSlot.venue.trim()) {
      toast.error('Please enter date and venue');
      return;
    }
    const dt = new Date(`${newSlot.date}T00:00:00`);
    const weekday = dt.toLocaleDateString('en-US', { weekday: 'long' });
    setSlots((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        date: newSlot.date,
        dayLabel: `${weekday}, ${newSlot.timeRange}`,
        venue: newSlot.venue.trim(),
        seats: Number(newSlot.seats) || 60,
      },
    ]);
    setSlotModalOpen(false);
    toast.success('Training slot added');
  };

  const handleRemoveSlot = (id) => {
    if (slots.length <= 1) {
      toast.error('At least one training slot is required');
      return;
    }
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  const buildPayload = () => ({
    courseId: selectedCourse.id,
    courseName: selectedCourse.name,
    trainingType: selectedCourse.trainingType,
    categoryLabel: `${selectedCourse.category} / ${selectedCourse.subcategory}`,
    trainer: selectedCourse.trainerName,
    source: selectedCourse.source,
    durationHours: selectedCourse.durationHours,
    audienceCategory,
    department: selectedDept.name,
    targetHeadcount: selectedDept.headcount,
    entity: selectedDept.entity,
    mode,
    slots,
  });

  const handleSaveDraft = () => {
    createLearningNeed(buildPayload(), true);
  };

  const handleGenerateAndPreview = () => {
    if (!slots.length) {
      toast.error('Add at least one date/time slot before generating');
      return;
    }
    setStep(2);
  };

  const handleBroadcastNow = () => {
    const created = createLearningNeed(buildPayload(), false);
    setGeneratedNeed(created);
    setStep(3);
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="NEW LEARNING NEED"
        title={viewMode === 'create' ? 'Generate a learning need' : 'Learning Need Register'}
        subtitle={
          viewMode === 'create'
            ? 'Pick a course, choose who it is for, add slots, then send the broadcast.'
            : 'All generated Learning Needs with frozen course fields, slots, and broadcast status.'
        }
        rightContent={
          <div className="flex flex-wrap items-center gap-4">
            {viewMode === 'create' && (
              <div className="hidden sm:flex items-center gap-2.5 text-[12.5px]">
                {[
                  { n: 1, label: 'Details' },
                  { n: 2, label: 'Preview' },
                  { n: 3, label: 'Broadcast' },
                ].map((st, idx) => (
                  <React.Fragment key={st.n}>
                    <button
                      type="button"
                      onClick={() => st.n < 3 && setStep(st.n)}
                      className="inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-[11.5px] font-bold flex items-center justify-center ${
                          step === st.n
                            ? 'adani-gradient text-white'
                            : step > st.n
                            ? 'bg-[#1D7A42] text-white'
                            : 'bg-white border border-[#DEDAD0] text-[#76798C]'
                        }`}
                      >
                        {step > st.n ? '✓' : st.n}
                      </span>
                      <span className={step === st.n ? 'font-bold text-[#17172B]' : 'text-[#76798C]'}>
                        {st.label}
                      </span>
                    </button>
                    {idx < 2 && <span className="w-6 h-[1px] bg-[#DEDAD0]" />}
                  </React.Fragment>
                ))}
              </div>
            )}

            <div className="inline-flex items-center bg-white border border-[#DEDAD0] rounded-full p-1">
              <button
                type="button"
                onClick={() => setViewMode('create')}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer ${
                  viewMode === 'create' ? 'bg-[#17172B] text-white' : 'text-[#646778]'
                }`}
              >
                Create Need
              </button>
              <button
                type="button"
                onClick={() => setViewMode('register')}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'register' ? 'bg-[#17172B] text-white' : 'text-[#646778]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Register ({learningNeeds.length})
              </button>
            </div>
          </div>
        }
      />

      {viewMode === 'register' ? (
        <DataTable
          keyField="id"
          data={learningNeeds}
          columns={[
            { key: 'id', label: 'LEARNING NEED ID', sortable: true, render: (r) => <span className="font-bold text-[#0077B6]">{r.id}</span> },
            {
              key: 'courseName',
              label: 'COURSE',
              sortable: true,
              render: (r) => (
                <div>
                  <div className="font-semibold text-[#17172B]">{r.courseId} · {r.courseName}</div>
                  <div className="text-[12px] text-[#646778]">{r.trainingType} · {r.categoryLabel}</div>
                </div>
              ),
            },
            { key: 'department', label: 'TARGET DEPT', render: (r) => <span>{r.department} ({r.targetHeadcount})</span> },
            { key: 'audienceCategory', label: 'CATEGORY', render: (r) => <Badge tone={statusToTone(r.audienceCategory)}>{r.audienceCategory}</Badge> },
            { key: 'mode', label: 'MODE', render: (r) => <Badge tone={statusToTone(r.mode)}>{r.mode}</Badge> },
            { key: 'slots', label: 'SLOTS', align: 'right', render: (r) => <span className="font-semibold">{r.slots?.length || 1}</span> },
            { key: 'status', label: 'STATUS', render: (r) => <Badge tone={statusToTone(r.status)} dot>{r.status}</Badge> },
            {
              key: 'actions',
              label: 'WORKFLOW',
              align: 'right',
              render: (r) => (
                <div className="inline-flex items-center gap-1.5">
                  {r.audienceCategory !== 'Mandatory for All' && r.status !== 'Draft' && r.status !== 'Closed' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => navigate(`/training/nominations?needId=${r.id}`)}
                    >
                      Form Link
                    </Button>
                  )}
                  {r.status !== 'Closed' && r.status !== 'Draft' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        const closed = closeLearningNeed(r.id);
                        if (closed) {
                          downloadCSV(`management-review-pack-${closed.id}.csv`, [
                            {
                              LearningNeedID: closed.id,
                              CourseID: closed.courseId,
                              CourseName: closed.courseName,
                              Department: closed.department,
                              TargetHeadcount: closed.targetHeadcount,
                              Category: closed.audienceCategory,
                              Mode: closed.mode,
                              Status: 'Closed',
                              ClosedDate: new Date().toISOString().slice(0, 10),
                            },
                          ]);
                        }
                      }}
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Close
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Main Form / Preview / Broadcast Column */}
          <div className="lg:col-span-8">
            <Card>
              {step === 1 && (
                <div className="space-y-7">
                  {/* Step 1: Course */}
                  <section>
                    <div className="flex items-start gap-3 mb-4">
                      <span className="w-8 h-8 rounded-xl adani-gradient text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <div>
                        <h2 className="text-[16px] font-bold text-[#17172B]">Course</h2>
                        <p className="text-[12.5px] text-[#646778]">
                          Only active courses from the Training Master. Details fill in and are locked.
                        </p>
                      </div>
                    </div>

                    <div className="mb-3.5">
                      <label className="block text-[12px] font-medium text-[#4A4D5E] mb-1">
                        Course *
                      </label>
                      <select
                        value={selectedCourseId}
                        onChange={(e) => setSelectedCourseId(e.target.value)}
                        className="w-full h-11 px-4 rounded-xl border-2 border-[#0077B6] bg-white text-[13.5px] font-semibold text-[#17172B] focus:outline-none"
                      >
                        {activeCourses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.id} · {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedCourse && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { label: 'Course ID', value: selectedCourse.id },
                          { label: 'Training type', value: selectedCourse.trainingType },
                          { label: 'Category', value: `${selectedCourse.category} / ${selectedCourse.subcategory}` },
                          { label: 'Trainer', value: selectedCourse.trainerName },
                          { label: 'Source', value: selectedCourse.source },
                          { label: 'Duration', value: `${selectedCourse.durationHours} hours` },
                        ].map((field) => (
                          <div key={field.label}>
                            <label className="block text-[11.5px] text-[#646778] mb-1">
                              {field.label}
                            </label>
                            <div className="h-10 px-3.5 rounded-xl bg-[#F4F3F0] border border-[#EAE7E0] flex items-center justify-between text-[13px] font-medium text-[#4A4D5E]">
                              <span className="truncate">{field.value}</span>
                              <Lock className="w-3.5 h-3.5 text-[#9B9EAE] shrink-0 ml-2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <hr className="border-[#EFECE6]" />

                  {/* Step 2: Audience */}
                  <section>
                    <div className="flex items-start gap-3 mb-4">
                      <span className="w-8 h-8 rounded-xl adani-gradient text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <div>
                        <h2 className="text-[16px] font-bold text-[#17172B]">Audience</h2>
                        <p className="text-[12.5px] text-[#646778]">
                          The category decides what the email contains.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                      {AUDIENCE_CATEGORIES.map((cat) => {
                        const selected = audienceCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setAudienceCategory(cat.id)}
                            className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                              selected
                                ? 'border-[#0077B6] bg-[#F5FAFE] ring-1 ring-[#0077B6]'
                                : 'border-[#DEDAD0] bg-white hover:bg-[#FAF9F6]'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className={`w-4 h-0.5 rounded-full ${cat.accent}`} />
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  selected ? 'border-[#0077B6] bg-[#0077B6]' : 'border-[#CFCAC0]'
                                }`}
                              >
                                {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </span>
                            </div>
                            <div className="text-[13.5px] font-bold text-[#17172B]">{cat.title}</div>
                            <div className="mt-1 text-[12px] text-[#646778] leading-snug">{cat.desc}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                      <div className="sm:col-span-8">
                        <label className="block text-[12px] font-medium text-[#4A4D5E] mb-1">
                          Department *
                        </label>
                        <select
                          value={departmentName}
                          onChange={(e) => setDepartmentName(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl border border-[#DEDAD0] bg-white text-[13px] font-medium text-[#17172B] focus:outline-none focus:border-[#0077B6]"
                        >
                          {DEPARTMENTS.map((d) => (
                            <option key={d.name} value={d.name}>
                              {d.name} · {d.headcount} people ({d.entity})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-4">
                        <label className="block text-[12px] font-medium text-[#4A4D5E] mb-1">
                          Mode *
                        </label>
                        <div className="grid grid-cols-2 bg-[#F2EFE9] p-1 rounded-full border border-[#E6E2D9] h-11 items-center">
                          {['Online', 'Offline'].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setMode(m)}
                              className={`h-9 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                                mode === m
                                  ? 'bg-[#17172B] text-white'
                                  : 'text-[#646778] hover:text-[#17172B]'
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <hr className="border-[#EFECE6]" />

                  {/* Step 3: Slots */}
                  <section>
                    <div className="flex items-start gap-3 mb-4">
                      <span className="w-8 h-8 rounded-xl adani-gradient text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <div>
                        <h2 className="text-[16px] font-bold text-[#17172B]">Slots</h2>
                        <p className="text-[12.5px] text-[#646778]">
                          People can only pick from these dates.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {slots.map((slot) => {
                        const dt = new Date(`${slot.date}T00:00:00`);
                        const mon = dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                        const day = dt.getDate();
                        return (
                          <div
                            key={slot.id}
                            className="p-3.5 rounded-xl border border-[#E8E4DC] bg-white flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="w-11 h-12 rounded-xl overflow-hidden border border-[#E8E4DC] flex flex-col text-center shrink-0">
                                <div className="adani-gradient text-white text-[10px] font-bold py-0.5 tracking-wider">
                                  {mon}
                                </div>
                                <div className="flex-1 flex items-center justify-center text-[15px] font-extrabold text-[#17172B] bg-white">
                                  {day}
                                </div>
                              </div>
                              <div>
                                <div className="text-[13.5px] font-bold text-[#17172B]">{slot.dayLabel}</div>
                                <div className="text-[12.5px] text-[#646778]">{slot.venue}</div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="px-2.5 py-1 rounded-full bg-[#F3F1EC] text-[12px] font-semibold text-[#4A4D5E]">
                                {slot.seats} seats
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveSlot(slot.id)}
                                className="text-[12.5px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => setSlotModalOpen(true)}
                        className="w-full h-12 rounded-xl border border-dashed border-[#D6D1C7] hover:border-[#0077B6] hover:bg-[#FAF9F6] text-[13px] font-semibold text-[#0077B6] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add another slot
                      </button>
                    </div>
                  </section>

                  <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setViewMode('register')}
                      className="px-4 py-2 text-[13px] font-semibold text-[#0077B6] hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                    <Button variant="secondary" onClick={handleSaveDraft}>
                      Save as draft
                    </Button>
                    <Button variant="gradient" onClick={handleGenerateAndPreview}>
                      Generate &amp; preview
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge tone="blue">Step 2 · Review &amp; Confirm Broadcast</Badge>
                      <h2 className="mt-2 text-[20px] font-bold text-[#17172B]">
                        Confirm Learning Need {previewId}
                      </h2>
                      <p className="text-[13px] text-[#646778]">
                        Once broadcast, HR-entered fields are frozen across Nomination forms and Readiness checklists.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E4DC]">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Course</div>
                      <div className="text-[14px] font-bold text-[#17172B] mt-0.5">
                        {selectedCourse?.id} · {selectedCourse?.name}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Audience Category</div>
                      <div className="text-[14px] font-bold text-[#17172B] mt-0.5">{audienceCategory}</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Target Department</div>
                      <div className="text-[14px] font-bold text-[#17172B] mt-0.5">
                        {selectedDept.name} ({selectedDept.headcount} people)
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.06em] text-[#76798C] font-semibold">Delivery Mode &amp; Slots</div>
                      <div className="text-[14px] font-bold text-[#17172B] mt-0.5">
                        {mode} · {slots.length} slot(s) · {totalSeats} seats
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <Button variant="secondary" onClick={() => setStep(1)}>
                      Back to Details
                    </Button>
                    <Button variant="gradient" onClick={handleBroadcastNow}>
                      <Mail className="w-4 h-4" />
                      Confirm &amp; Broadcast Email
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="py-8 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#E7F6EC] text-[#1D7A42] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h2 className="text-[22px] font-bold text-[#17172B]">
                    Learning Need {generatedNeed?.id} Broadcasted!
                  </h2>
                  <p className="text-[13.5px] text-[#646778] max-w-md mx-auto">
                    Communication dispatched to <strong>{selectedDept.headcount}</strong> stakeholders in{' '}
                    <strong>{selectedDept.name}</strong>. Calendar slots and Training Readiness checklist have been initialized automatically.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setGeneratedNeed(null);
                        setStep(1);
                      }}
                    >
                      Create Another Need
                    </Button>
                    <Button variant="primary" onClick={() => setViewMode('register')}>
                      View Learning Need Register
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Right Preview Sidebar (Exact Figma Screenshot 200550 & 200619) */}
          <div className="lg:col-span-4 space-y-4">
            <Card>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
                  LEARNING NEED ID
                </span>
                <Badge tone={step === 3 ? 'green' : 'amber'}>
                  {step === 3 ? 'Broadcast' : 'Draft'}
                </Badge>
              </div>
              <div className="text-[26px] font-extrabold text-[#17172B] tracking-tight">
                {previewId}
              </div>
              <p className="mt-1 text-[12.5px] text-[#646778]">
                Created when you click Generate. Status then moves to Broadcast.
              </p>

              <div className="mt-4 pt-3 border-t border-[#EFECE6]">
                <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                  <span className="font-semibold text-[#17172B]">
                    {selectedDept.headcount} people · {totalSeats} seats
                  </span>
                  <span className="font-semibold text-[#646778] tabular-nums">{capacityPct}% filled</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#EFECE6] overflow-hidden">
                  <div
                    className="h-full rounded-full adani-gradient-horizontal transition-all duration-300"
                    style={{ width: `${capacityPct}%` }}
                  />
                </div>
              </div>
            </Card>

            {/* Live Email Preview Card */}
            <Card className="bg-[#FAF8F4]/90">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#643B94]">
                LIVE EMAIL PREVIEW
              </div>
              <h3 className="mt-1.5 text-[15px] font-bold text-[#17172B]">
                {audienceCategory === 'Mandatory for All'
                  ? `Mandatory training: ${selectedCourse?.name}`
                  : audienceCategory === 'Mandatory Role Based'
                  ? `Role-based nomination: ${selectedCourse?.name}`
                  : `Optional programme invite: ${selectedCourse?.name}`}
              </h3>
              <p className="mt-0.5 text-[12px] text-[#646778]">
                From L&amp;D Team, {selectedDept.entity} → {selectedDept.name} ({selectedDept.headcount})
              </p>

              <div className="mt-3 p-4 rounded-xl bg-white border border-[#E8E4DC] space-y-3">
                <p className="text-[12.5px] text-[#17172B]">Hello,</p>
                <p className="text-[12.5px] text-[#4A4D5E] leading-relaxed">
                  {audienceCategory === 'Mandatory for All'
                    ? `You are required to attend ${selectedCourse?.name} (${selectedCourse?.id}). Please join one of the sessions below.`
                    : audienceCategory === 'Mandatory Role Based'
                    ? `Your role requires completion of ${selectedCourse?.name} (${selectedCourse?.id}). Please submit the nomination form with your preferred slot.`
                    : `You are invited to ${selectedCourse?.name} (${selectedCourse?.id}). Please accept or decline a slot below.`}
                </p>

                <div className="space-y-2">
                  {slots.map((s) => {
                    const dt = new Date(`${s.date}T00:00:00`);
                    const mon = dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                    const day = dt.getDate();
                    const timeOnly = s.dayLabel.split(',')[1]?.trim() || s.dayLabel;
                    return (
                      <div key={s.id} className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E8E4DC] flex flex-col text-center shrink-0">
                          <div className="adani-gradient text-white text-[9px] font-bold py-0.5">
                            {mon}
                          </div>
                          <div className="flex-1 flex items-center justify-center text-[13px] font-bold text-[#17172B]">
                            {day}
                          </div>
                        </div>
                        <div className="text-[12px] font-semibold text-[#17172B] truncate">
                          {s.dayLabel.slice(0, 3)} {timeOnly} · {s.venue.split(',')[1]?.trim() || s.venue}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {mode === 'Online' && (
                  <div className="p-2.5 rounded-lg bg-[#F2ECFA] border border-[#E0D1F4] text-[11.5px] text-[#5F398F] flex items-start gap-2">
                    <Video className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-bold">Platform: {selectedCourse?.source || 'MS Teams'}</div>
                      <div className="truncate underline">
                        https://teams.microsoft.com/l/meetup-join/adani-ld-{selectedCourse?.id?.toLowerCase()}
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (audienceCategory !== 'Mandatory for All') {
                        navigate('/training/nominations');
                      } else {
                        toast.success('Training link & calendar details included in email');
                      }
                    }}
                    className="inline-flex items-center justify-center px-5 py-2 rounded-full adani-gradient text-white text-[12.5px] font-semibold cursor-pointer"
                  >
                    {audienceCategory === 'Mandatory for All'
                      ? 'View training details'
                      : 'Open nomination form'}
                  </button>
                </div>
              </div>
            </Card>

            <div className="p-4 rounded-2xl bg-[#F2ECFA] border border-[#E0D1F4] flex items-start gap-3">
              <Lock className="w-4 h-4 text-[#643B94] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#5B3686] leading-relaxed">
                After you generate, the course, department, category, mode and slots are locked for every form. Each email sent is logged.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add Slot Modal */}
      <Modal
        open={slotModalOpen}
        onClose={() => setSlotModalOpen(false)}
        title="Add Training Slot"
        subtitle="Participants will only be able to pick from HR-defined slots."
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSlotModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddSlot}>
              Add Slot
            </Button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Date *</label>
            <input
              type="date"
              value={newSlot.date}
              onChange={(e) => setNewSlot((p) => ({ ...p, date: e.target.value }))}
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Time Window *</label>
            <input
              type="text"
              value={newSlot.timeRange}
              onChange={(e) => setNewSlot((p) => ({ ...p, timeRange: e.target.value }))}
              placeholder="e.g. 10:00 – 14:00"
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Venue / Platform *</label>
            <input
              type="text"
              value={newSlot.venue}
              onChange={(e) => setNewSlot((p) => ({ ...p, venue: e.target.value }))}
              placeholder="e.g. Shantigram Training Centre, Hall B"
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">Seat Capacity</label>
            <input
              type="number"
              min="5"
              value={newSlot.seats}
              onChange={(e) => setNewSlot((p) => ({ ...p, seats: e.target.value }))}
              className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
            />
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
