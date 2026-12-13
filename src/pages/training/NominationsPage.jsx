import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Lock, Plus, Search, Undo2, X } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { usePortal } from '../../context/PortalContext';
import { COURSE_CATEGORY_MAP, EMPLOYEES_DATA } from '../../data/seedData';

export function NominationsPage() {
  const {
    nominations,
    learningNeeds,
    addNomination,
    updateNominationStatus,
    withdrawNomination,
    entityFilter,
    currentUser,
    permissions,
  } = usePortal();

  const [searchParams] = useSearchParams();
  const deepLinkedNeedId = searchParams.get('needId');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const selectableNeeds = useMemo(
    () => learningNeeds.filter((ln) => ln.status !== 'Draft' && ln.status !== 'Closed'),
    [learningNeeds]
  );

  const [selectedNeedId, setSelectedNeedId] = useState(
    deepLinkedNeedId || selectableNeeds[0]?.id || ''
  );
  const [employeeName, setEmployeeName] = useState(currentUser.name);
  const [employeeId, setEmployeeId] = useState(
    EMPLOYEES_DATA.find((e) => e.name === currentUser.name)?.id || 'AR-1620'
  );
  const [formCategory, setFormCategory] = useState('Leadership');
  const [formSubcategory, setFormSubcategory] = useState(COURSE_CATEGORY_MAP.Leadership[0]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [decision, setDecision] = useState('Accepted');

  useEffect(() => {
    if (deepLinkedNeedId && selectableNeeds.some((n) => n.id === deepLinkedNeedId)) {
      setSelectedNeedId(deepLinkedNeedId);
      setModalOpen(true);
    }
  }, [deepLinkedNeedId, selectableNeeds]);

  const managerTeamNames = useMemo(
    () =>
      new Set(
        EMPLOYEES_DATA.filter((e) => e.manager === currentUser.name).map((e) => e.name)
      ),
    [currentUser.name]
  );

  const selectedNeed =
    selectableNeeds.find((n) => n.id === selectedNeedId) || selectableNeeds[0];

  const needSlots = useMemo(() => {
    if (!selectedNeed?.slots?.length) return ['Default HR Schedule'];
    return selectedNeed.slots.map((s) => `${s.date} · ${s.dayLabel} · ${s.venue}`);
  }, [selectedNeed]);

  const filteredNominations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return nominations.filter((n) => {
      const matchOwner =
        currentUser.rolePill === 'Employee'
          ? n.employeeName === currentUser.name
          : currentUser.rolePill === 'Manager'
          ? managerTeamNames.has(n.employeeName)
          : true;
      const matchEntity = entityFilter === 'All' || n.entity === entityFilter;
      const matchStatus = statusFilter === 'All' || n.status === statusFilter;
      const matchSearch =
        !q ||
        n.employeeName.toLowerCase().includes(q) ||
        n.employeeId.toLowerCase().includes(q) ||
        n.courseId.toLowerCase().includes(q) ||
        n.courseName.toLowerCase().includes(q);
      return matchOwner && matchEntity && matchStatus && matchSearch;
    });
  }, [nominations, currentUser.rolePill, currentUser.name, managerTeamNames, entityFilter, statusFilter, search]);

  const handleNeedChange = (id) => {
    setSelectedNeedId(id);
    const need = selectableNeeds.find((n) => n.id === id);
    if (need?.slots?.length) {
      const s = need.slots[0];
      setSelectedSlot(`${s.date} · ${s.dayLabel} · ${s.venue}`);
    } else {
      setSelectedSlot('');
    }
  };

  const openModal = () => {
    const first = selectableNeeds[0];
    if (first) {
      setSelectedNeedId(first.id);
      if (first.slots?.length) {
        const s = first.slots[0];
        setSelectedSlot(`${s.date} · ${s.dayLabel} · ${s.venue}`);
      }
    }
    setModalOpen(true);
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!selectedNeed || !employeeName.trim() || !employeeId.trim()) return;
    const slotValue = selectedSlot || needSlots[0];
    addNomination({
      learningNeedId: selectedNeed.id,
      employeeId: employeeId.trim().toUpperCase(),
      employeeName: employeeName.trim(),
      department: selectedNeed.department,
      entity: selectedNeed.entity === 'All' ? 'Adani Realty' : selectedNeed.entity,
      courseId: selectedNeed.courseId,
      courseName: selectedNeed.courseName,
      trainingType: selectedNeed.trainingType,
      audienceCategory: selectedNeed.audienceCategory,
      mode: selectedNeed.mode,
      selectedSlot: slotValue,
      availableSlots: needSlots,
      formCategory:
        selectedNeed.audienceCategory === 'Mandatory Role Based'
          ? formCategory
          : selectedNeed.categoryLabel.split('/')[0].trim(),
      formSubcategory:
        selectedNeed.audienceCategory === 'Mandatory Role Based'
          ? formSubcategory
          : selectedNeed.categoryLabel.split('/')[1]?.trim() || 'General',
      status:
        selectedNeed.audienceCategory === 'Non-Mandatory' ? decision : 'Accepted',
    });
    setModalOpen(false);
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="NOMINATION REGISTER"
        title="Nominations"
        subtitle="Category-specific nomination & information forms with HR-locked course details and slot validation."
        rightContent={
          <Button variant="primary" onClick={openModal}>
            <Plus className="w-4 h-4" />
            Submit Nomination Form
          </Button>
        }
      />

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#8B8E9F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee, ID or Course ID"
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#DEDAD0] text-[13px] focus:outline-none focus:border-[#0077B6]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Accepted', 'Pending', 'Waitlisted', 'Rejected', 'Withdrawn'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-9 px-4 rounded-full text-[12.5px] font-semibold border cursor-pointer ${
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
        data={filteredNominations}
        columns={[
          { key: 'id', label: 'NOM ID', sortable: true, render: (r) => <span className="font-bold text-[#0077B6]">{r.id}</span> },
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
            key: 'courseName',
            label: 'COURSE',
            render: (r) => (
              <div>
                <div className="font-semibold text-[#17172B]">{r.courseId} · {r.courseName}</div>
                <div className="text-[12px] text-[#646778]">{r.audienceCategory} · {r.mode}</div>
              </div>
            ),
          },
          {
            key: 'selectedSlot',
            label: 'SELECTED SLOT',
            render: (r) => <span className="text-[12.5px] text-[#4A4D5E]">{r.selectedSlot}</span>,
          },
          {
            key: 'status',
            label: 'STATUS',
            sortable: true,
            render: (r) => <Badge tone={statusToTone(r.status)} dot>{r.status}</Badge>,
          },
          {
            key: 'actions',
            label: 'ACTION',
            align: 'right',
            render: (r) => (
              <div className="inline-flex items-center gap-1.5">
                {permissions.canDecideNominations && (
                  <>
                    <button
                      type="button"
                      title="Accept nomination"
                      onClick={() => updateNominationStatus(r.id, 'Accepted')}
                      className="w-7 h-7 rounded-full border border-[#CDEBD6] bg-[#E7F6EC] text-[#1D7A42] flex items-center justify-center hover:opacity-80 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Reject nomination"
                      onClick={() => updateNominationStatus(r.id, 'Rejected')}
                      className="w-7 h-7 rounded-full border border-[#F6CED6] bg-[#FCEBED] text-[#B8224A] flex items-center justify-center hover:opacity-80 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {(r.status === 'Accepted' || r.status === 'Pending' || r.status === 'Waitlisted') && (
                  <button
                    type="button"
                    title="Withdraw nomination (NF-08)"
                    onClick={() => withdrawNomination(r.id)}
                    className="w-7 h-7 rounded-full border border-[#DEDAD0] bg-white text-[#4A4D5E] flex items-center justify-center hover:bg-[#FAF8F4] cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      {/* Category-Specific Nomination Form Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nomination / Information Form"
        subtitle="HR-defined fields are frozen; slot selection is restricted to available batches."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" onClick={handleSubmitForm}>
              Submit Nomination
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
              Learning Need *
            </label>
            <select
              value={selectedNeedId}
              onChange={(e) => handleNeedChange(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] font-semibold bg-white focus:outline-none focus:border-[#0077B6]"
            >
              {selectableNeeds.map((ln) => (
                <option key={ln.id} value={ln.id}>
                  {ln.id} · {ln.courseId} — {ln.courseName} ({ln.audienceCategory})
                </option>
              ))}
            </select>
          </div>

          {/* Frozen HR Fields */}
          {selectedNeed && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F4F3F0] border border-[#E8E4DC]">
              {[
                { label: 'Course ID & Name', value: `${selectedNeed.courseId} · ${selectedNeed.courseName}` },
                { label: 'Target Department', value: selectedNeed.department },
                { label: 'Audience Category', value: selectedNeed.audienceCategory },
                { label: 'Training Type & Mode', value: `${selectedNeed.trainingType} · ${selectedNeed.mode}` },
              ].map((f) => (
                <div key={f.label}>
                  <div className="text-[11px] text-[#76798C]">{f.label}</div>
                  <div className="flex items-center justify-between text-[12.5px] font-semibold text-[#4A4D5E] mt-0.5">
                    <span className="truncate">{f.value}</span>
                    <Lock className="w-3 h-3 text-[#9B9EAE] shrink-0 ml-1" />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Employee ID *
              </label>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px] uppercase"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Employee Name *
              </label>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#DEDAD0] text-[13px]"
              />
            </div>
          </div>

          {selectedNeed?.audienceCategory === 'Mandatory Role Based' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                  Course Category (Role Based) *
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => {
                    const c = e.target.value;
                    setFormCategory(c);
                    setFormSubcategory(COURSE_CATEGORY_MAP[c][0]);
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white"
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
                  value={formSubcategory}
                  onChange={(e) => setFormSubcategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white"
                >
                  {(COURSE_CATEGORY_MAP[formCategory] || []).map((sub) => (
                    <option key={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
              Select HR-Approved Slot *
            </label>
            <select
              value={selectedSlot || needSlots[0]}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#DEDAD0] text-[13px] bg-white"
            >
              {needSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          {selectedNeed?.audienceCategory === 'Non-Mandatory' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#4A4D5E] mb-1">
                Nominee Response (Optional Training)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Accepted', 'Rejected'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDecision(opt)}
                    className={`h-10 rounded-xl border text-[13px] font-semibold cursor-pointer ${
                      decision === opt
                        ? opt === 'Accepted'
                          ? 'bg-[#E7F6EC] border-[#1D7A42] text-[#1D7A42]'
                          : 'bg-[#FCEBED] border-[#B8224A] text-[#B8224A]'
                        : 'bg-white border-[#DEDAD0] text-[#4A4D5E]'
                    }`}
                  >
                    {opt === 'Accepted' ? 'Accept Nomination' : 'Decline / Reject'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </Modal>
    </PageWrapper>
  );
}
