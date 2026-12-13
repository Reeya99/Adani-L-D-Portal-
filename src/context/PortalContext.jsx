import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  BUDGET_DATA,
  EFFECTIVENESS_DATA,
  EMPLOYEES_DATA,
  INITIAL_ALERTS,
  INITIAL_ATTENDANCE,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_COMPLIANCE,
  INITIAL_COURSES,
  INITIAL_LEARNING_NEEDS,
  INITIAL_NOMINATIONS,
  INITIAL_READINESS,
  PERSONAS,
} from '../data/seedData';
import { getRoleConfig, isRouteAllowedForRole } from '../data/rbac';

const STORAGE_KEY = 'adani_ld_portal_v3';

const PortalContext = createContext(null);

const INITIAL_AUDIT_LOGS = [
  {
    id: 'AUD-101',
    timestamp: '2026-12-13 18:10',
    actor: 'Priya Shah (HR / L&D)',
    module: 'Learning Need',
    action: 'Broadcasted LN-2026-0148 (SAF101) to Construction — Projects',
    referenceId: 'LN-2026-0148',
  },
  {
    id: 'AUD-102',
    timestamp: '2026-12-12 16:45',
    actor: 'Priya Shah (HR / L&D)',
    module: 'Training Master',
    action: 'Updated SAF101 curriculum to v3',
    referenceId: 'SAF101',
  },
  {
    id: 'AUD-103',
    timestamp: '2026-12-11 11:20',
    actor: 'Rajesh Mehta (Manager)',
    module: 'Compliance',
    action: 'Sent POSH01 compliance reminder to Neha Kulkarni',
    referenceId: 'POSH01',
  },
];

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function PortalProvider({ children }) {
  const saved = useMemo(() => loadPersistedState(), []);

  const [isAuthenticated, setIsAuthenticated] = useState(saved?.isAuthenticated ?? false);
  const [currentUser, setCurrentUser] = useState(saved?.currentUser || PERSONAS[0]);
  const [entityFilter, setEntityFilter] = useState(saved?.entityFilter || 'All');
  const [periodFilter, setPeriodFilter] = useState(saved?.periodFilter || 'Apr – Dec 2026');
  const [pillarFilter, setPillarFilter] = useState(saved?.pillarFilter || 'All pillars');

  const [courses, setCourses] = useState(saved?.courses || INITIAL_COURSES);
  const [learningNeeds, setLearningNeeds] = useState(saved?.learningNeeds || INITIAL_LEARNING_NEEDS);
  const [calendarEvents, setCalendarEvents] = useState(saved?.calendarEvents || INITIAL_CALENDAR_EVENTS);
  const [nominations, setNominations] = useState(saved?.nominations || INITIAL_NOMINATIONS);
  const [readinessList, setReadinessList] = useState(
    saved?.readinessList ||
      INITIAL_READINESS.map((r) => ({
        ...r,
        publishedToCalendar: r.checklist
          ? Object.values(r.checklist).filter(Boolean).length >= 7
          : false,
      }))
  );
  const [attendance, setAttendance] = useState(saved?.attendance || INITIAL_ATTENDANCE);
  const [compliance, setCompliance] = useState(saved?.compliance || INITIAL_COMPLIANCE);
  const [alerts, setAlerts] = useState(saved?.alerts || INITIAL_ALERTS);
  const [effectivenessRecords, setEffectivenessRecords] = useState(
    saved?.effectivenessRecords || EFFECTIVENESS_DATA.programEffectiveness
  );
  const [auditLogs, setAuditLogs] = useState(saved?.auditLogs || INITIAL_AUDIT_LOGS);
  const [hrBudgetOverrides, setHrBudgetOverrides] = useState(
    saved?.hrBudgetOverrides || {
      All: BUDGET_DATA.entities.All.hrAnnualBudget,
      'Adani Realty': BUDGET_DATA.entities['Adani Realty'].hrAnnualBudget,
      NMDPL: BUDGET_DATA.entities.NMDPL.hrAnnualBudget,
    }
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated,
          currentUser,
          entityFilter,
          periodFilter,
          pillarFilter,
          courses,
          learningNeeds,
          calendarEvents,
          nominations,
          readinessList,
          attendance,
          compliance,
          alerts,
          effectivenessRecords,
          auditLogs,
          hrBudgetOverrides,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    isAuthenticated,
    currentUser,
    entityFilter,
    periodFilter,
    pillarFilter,
    courses,
    learningNeeds,
    calendarEvents,
    nominations,
    readinessList,
    attendance,
    compliance,
    alerts,
    effectivenessRecords,
    auditLogs,
    hrBudgetOverrides,
  ]);

  const appendAudit = (module, action, referenceId = '—') => {
    const entry = {
      id: `AUD-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor: `${currentUser.name} (${currentUser.rolePill})`,
      module,
      action,
      referenceId,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const addAlert = (alert) => {
    const newAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      read: false,
      severity: 'info',
      channel: 'Portal + Email',
      ...alert,
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const signInWithPersona = (personaId) => {
    const persona = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];
    setCurrentUser(persona);
    setIsAuthenticated(true);
    toast.success(`Signed in as ${persona.name} (${persona.rolePill})`);
  };

  const signOut = () => {
    setIsAuthenticated(false);
    toast('Signed out of Adani L&D Portal');
  };

  // Training Master CRUD + Excel/CSV Import (TM-01..TM-08)
  const addCourse = (courseInput) => {
    const normalizedId = courseInput.id.trim().toUpperCase();
    if (courses.some((c) => c.id.toUpperCase() === normalizedId)) {
      toast.error(`Course ID ${normalizedId} already exists. Course IDs must be unique.`);
      return false;
    }
    const newCourse = {
      ...courseInput,
      id: normalizedId,
      version: 1,
      usedInCount: 0,
      status: 'Active',
      versionHistory: [
        {
          version: 'v1',
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          note: `Initial Training Master release — ${currentUser.name}`,
        },
      ],
    };
    setCourses((prev) => [newCourse, ...prev]);
    appendAudit('Training Master', `Created course ${normalizedId} (${courseInput.name})`, normalizedId);
    toast.success(`Course ${normalizedId} added to Training Master`);
    return true;
  };

  const importCourses = (rows) => {
    const existingIds = new Set(courses.map((c) => c.id.toUpperCase()));
    const validTypes = new Set(['Technical', 'Behavioural']);
    const validSources = new Set(['Workshop', 'Teams Meeting', 'eVidyalaya', 'YouTube']);
    const accepted = [];
    const errors = [];

    rows.forEach((row, idx) => {
      const line = idx + 1;
      const id = String(row.id || row.courseId || '').trim().toUpperCase();
      const name = String(row.name || row.courseName || '').trim();
      const category = String(row.category || '').trim() || 'EHS';
      const subcategory = String(row.subcategory || '').trim() || 'General';
      const trainerType = String(row.trainerType || 'External').trim();
      const trainerName = String(row.trainerName || '').trim();
      const source = String(row.source || 'Workshop').trim();
      const trainingType = String(row.trainingType || 'Technical').trim();

      if (!id || !name || !trainerName) {
        errors.push(`Row ${line}: Missing Course ID, Course Name, or Trainer Name.`);
        return;
      }
      if (!/^[A-Z0-9_-]{3,16}$/.test(id)) {
        errors.push(`Row ${line}: Invalid alphanumeric Course ID "${id}".`);
        return;
      }
      if (existingIds.has(id)) {
        errors.push(`Row ${line}: Duplicate Course ID "${id}" rejected (TM-08).`);
        return;
      }
      if (!validTypes.has(trainingType)) {
        errors.push(`Row ${line}: Training Type must be Technical or Behavioural.`);
        return;
      }
      if (!validSources.has(source)) {
        errors.push(`Row ${line}: Source "${source}" not supported.`);
        return;
      }

      existingIds.add(id);
      accepted.push({
        id,
        name,
        category,
        subcategory,
        trainerType: trainerType === 'Internal' ? 'Internal' : 'External',
        trainerName,
        source,
        trainingType,
        durationHours: Number(row.durationHours) || 4,
        status: 'Active',
        version: 1,
        usedInCount: 0,
        entity: row.entity?.trim() || 'All',
        description: row.description?.trim() || 'Imported via Training Master Excel upload.',
        versionHistory: [
          {
            version: 'v1',
            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            note: `Bulk imported — ${currentUser.name}`,
          },
        ],
      });
    });

    if (accepted.length) {
      setCourses((prev) => [...accepted, ...prev]);
      appendAudit('Training Master', `Bulk imported ${accepted.length} course(s) from Excel/CSV`, accepted.map((c) => c.id).join(', '));
      toast.success(`Imported ${accepted.length} course(s)`);
    }
    return { acceptedCount: accepted.length, errors };
  };

  const updateCourse = (courseId, updates) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const nextVersion = (c.version || 1) + 1;
        return {
          ...c,
          ...updates,
          version: nextVersion,
          versionHistory: [
            {
              version: `v${nextVersion}`,
              date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
              note: `Updated details — ${currentUser.name}`,
            },
            ...(c.versionHistory || []),
          ],
        };
      })
    );
    appendAudit('Training Master', `Updated course ${courseId}`, courseId);
    toast.success(`Course ${courseId} updated (v+1 logged)`);
  };

  const toggleCourseStatus = (courseId) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const nextStatus = c.status === 'Active' ? 'Inactive' : 'Active';
        appendAudit('Training Master', `Marked ${courseId} as ${nextStatus}`, courseId);
        toast.success(`${c.id} marked ${nextStatus}`);
        return { ...c, status: nextStatus };
      })
    );
  };

  // Learning Need creation, broadcast & Stage 12 Closure
  const createLearningNeed = (needInput, asDraft = false) => {
    const num = 149 + learningNeeds.length;
    const id = `LN-2026-0${num}`;
    const status = asDraft ? 'Draft' : 'Broadcast';
    const meetingLink =
      needInput.mode === 'Online'
        ? `https://teams.microsoft.com/l/meetup-join/adani-ld-${needInput.courseId.toLowerCase()}-${num}`
        : null;

    const newNeed = {
      ...needInput,
      id,
      status,
      meetingLink,
      createdAt: new Date().toISOString().slice(0, 10),
      broadcastedAt: asDraft ? null : new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setLearningNeeds((prev) => [newNeed, ...prev]);

    setCourses((prev) =>
      prev.map((c) => (c.id === needInput.courseId ? { ...c, usedInCount: (c.usedInCount || 0) + 1 } : c))
    );

    if (!asDraft) {
      // SoW Stage 6 -> 7: Create Readiness record; Calendar publishing waits until Readiness is Ready!
      const newReadiness = {
        id: `RDY-${Date.now().toString().slice(-3)}`,
        learningNeedId: id,
        courseId: needInput.courseId,
        courseName: needInput.courseName,
        audienceCategory: needInput.audienceCategory,
        dateTime: needInput.slots?.[0]?.dayLabel || 'Scheduled Slot',
        mode: needInput.mode,
        attendeeCount:
          needInput.audienceCategory === 'Mandatory for All'
            ? needInput.targetHeadcount
            : 0,
        attendeeSource:
          needInput.audienceCategory === 'Mandatory for All'
            ? `Applicable population (${needInput.targetHeadcount})`
            : 'Nomination register (0)',
        entity: needInput.entity,
        publishedToCalendar: false,
        pendingSlots: needInput.slots || [],
        checklist: {
          approval: true,
          content: true,
          trainer: false,
          venue: needInput.mode === 'Online',
          contract: false,
          invite: true,
          logistics: false,
          feedback: false,
        },
      };
      setReadinessList((prev) => [newReadiness, ...prev]);

      addAlert({
        type: 'Learning Need Broadcast',
        title: `Broadcast sent for ${id} (${needInput.courseId})`,
        message: `${needInput.audienceCategory} communication sent to ${needInput.department} (${needInput.targetHeadcount} people). Complete Readiness to publish on Calendar.`,
        recipient: `${needInput.department} (${needInput.targetHeadcount})`,
        referenceId: id,
        severity: 'info',
      });
      appendAudit('Learning Need', `Generated & broadcast ${id} for ${needInput.courseId}`, id);
      toast.success(`Learning Need ${id} broadcast! Complete Readiness to publish on Calendar.`);
    } else {
      appendAudit('Learning Need', `Saved draft ${id} for ${needInput.courseId}`, id);
      toast.success(`Draft ${id} saved`);
    }

    return newNeed;
  };

  const closeLearningNeed = (needId) => {
    const target = learningNeeds.find((ln) => ln.id === needId);
    if (!target) return null;
    setLearningNeeds((prev) =>
      prev.map((ln) =>
        ln.id === needId
          ? { ...ln, status: 'Closed', closedAt: new Date().toISOString().slice(0, 10) }
          : ln
      )
    );
    appendAudit('Programme Closure', `Closed programme ${needId} (${target.courseId}) & generated review pack`, needId);
    toast.success(`Programme ${needId} closed — audit review pack ready`);
    return target;
  };

  // Readiness checklist + Calendar Publishing Gate (TR-06 -> Stage 7)
  const toggleReadinessItem = (readinessId, itemKey) => {
    setReadinessList((prev) =>
      prev.map((r) => {
        if (r.id !== readinessId) return r;
        return {
          ...r,
          checklist: {
            ...r.checklist,
            [itemKey]: !r.checklist[itemKey],
          },
        };
      })
    );
  };

  const publishReadinessToCalendar = (readinessId) => {
    const target = readinessList.find((r) => r.id === readinessId);
    if (!target) return;

    const linkedNeed = learningNeeds.find(
      (ln) => ln.id === target.learningNeedId || ln.courseId === target.courseId
    );
    const slotsToPublish = target.pendingSlots?.length
      ? target.pendingSlots
      : linkedNeed?.slots || [
          {
            date: '2027-01-28',
            dayLabel: target.dateTime,
            venue: target.mode === 'Online' ? 'MS Teams' : 'Shantigram Training Centre',
            seats: Math.max(40, target.attendeeCount || 60),
          },
        ];

    const newEvents = slotsToPublish.map((slot, idx) => ({
      id: `EVT-${Date.now()}-${idx}`,
      courseId: target.courseId,
      title: target.courseName,
      shortTitle: `${target.courseName.split(' ').slice(0, 2).join(' ')} · slot ${idx + 1}`,
      date: slot.date,
      time: slot.dayLabel?.split(',')[1]?.trim() || '10:00 – 14:00',
      categoryType:
        target.audienceCategory === 'Mandatory for All'
          ? 'Mandatory for all'
          : target.mode === 'Online'
          ? 'Online / virtual'
          : 'Offline / classroom',
      mode: target.mode,
      location: slot.venue || 'Training Centre',
      seats: Number(slot.seats) || 60,
      enrolled: target.attendeeCount || 0,
      entity: target.entity,
      status: 'Published',
    }));

    setCalendarEvents((prev) => [...newEvents, ...prev]);
    setReadinessList((prev) =>
      prev.map((r) => (r.id === readinessId ? { ...r, publishedToCalendar: true } : r))
    );
    if (linkedNeed) {
      setLearningNeeds((prev) =>
        prev.map((ln) => (ln.id === linkedNeed.id ? { ...ln, status: 'Scheduled' } : ln))
      );
    }

    appendAudit('Training Readiness', `Published ${target.courseId} (${target.courseName}) to Calendar`, target.courseId);
    toast.success(`${target.courseId} published to Calendar & Plan`);
  };

  // Nominations with Capacity, Waitlist & Withdrawal (NF-07, NF-08)
  const getSlotCapacity = (learningNeedId, slotLabel) => {
    const ln = learningNeeds.find((n) => n.id === learningNeedId);
    const matchingSlot = ln?.slots?.find((s) => slotLabel.includes(s.date));
    return Number(matchingSlot?.seats) || 60;
  };

  const addNomination = (nominationInput) => {
    const id = `NOM-${4020 + nominations.length}`;
    const capacity = getSlotCapacity(nominationInput.learningNeedId, nominationInput.selectedSlot);
    const acceptedForSlot = nominations.filter(
      (n) =>
        n.courseId === nominationInput.courseId &&
        n.selectedSlot === nominationInput.selectedSlot &&
        n.status === 'Accepted'
    ).length;

    let finalStatus = nominationInput.status;
    if (finalStatus === 'Accepted' && acceptedForSlot >= capacity) {
      finalStatus = 'Waitlisted';
    }

    const record = {
      ...nominationInput,
      id,
      status: finalStatus,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setNominations((prev) => [record, ...prev]);
    appendAudit('Nominations', `Submitted ${id} (${finalStatus}) for ${nominationInput.courseId}`, id);
    addAlert({
      type: 'Nomination Reminder',
      title: `Nomination ${id} (${finalStatus})`,
      message: `${nominationInput.employeeName} — ${nominationInput.courseId} for ${nominationInput.selectedSlot}.`,
      recipient: 'HR · L&D Admin',
      referenceId: id,
      severity: finalStatus === 'Waitlisted' ? 'warning' : 'info',
    });

    if (finalStatus === 'Waitlisted') {
      toast(`Slot full (${capacity} seats) — ${id} placed on Waitlist`, { icon: '⏳' });
    } else {
      toast.success(`Nomination ${id} recorded (${finalStatus})`);
    }
  };

  const updateNominationStatus = (id, status, extra = {}) => {
    setNominations((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status, ...extra } : n))
    );
    appendAudit('Nominations', `Updated ${id} status to ${status}`, id);
    toast.success(`Nomination ${id} updated to ${status}`);
  };

  const withdrawNomination = (id) => {
    const target = nominations.find((n) => n.id === id);
    if (!target) return;

    let promotedName = null;
    setNominations((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, status: 'Withdrawn' } : n));
      if (target.status === 'Accepted') {
        const waitlisted = updated.find(
          (n) =>
            n.id !== id &&
            n.courseId === target.courseId &&
            n.selectedSlot === target.selectedSlot &&
            n.status === 'Waitlisted'
        );
        if (waitlisted) {
          promotedName = waitlisted.employeeName;
          return updated.map((n) =>
            n.id === waitlisted.id ? { ...n, status: 'Accepted' } : n
          );
        }
      }
      return updated;
    });

    appendAudit('Nominations', `Withdrew nomination ${id}`, id);
    if (promotedName) {
      toast.success(`Withdrawn ${id}; Waitlisted nominee ${promotedName} promoted to Accepted`);
    } else {
      toast.success(`Nomination ${id} withdrawn`);
    }
  };

  // Attendance + Compliance Auto-Sync (AT-01..AT-06, Stage 11)
  const syncComplianceForAttendance = (empId, courseId, status) => {
    if (status !== 'Present') return;
    setCompliance((prev) =>
      prev.map((c) => {
        if (
          c.employeeId.toUpperCase() === empId.toUpperCase() &&
          c.courseId.toUpperCase() === courseId.toUpperCase() &&
          c.status !== 'Completed'
        ) {
          return { ...c, status: 'Completed' };
        }
        return c;
      })
    );
  };

  const updateAttendanceStatus = (attId, status, hours) => {
    const target = attendance.find((a) => a.id === attId);
    setAttendance((prev) =>
      prev.map((a) =>
        a.id === attId ? { ...a, status, hoursCredited: Number(hours) || 0 } : a
      )
    );
    if (target) {
      syncComplianceForAttendance(target.employeeId, target.courseId, status);
      appendAudit('Attendance', `Updated ${target.employeeName} (${target.courseId}) to ${status}`, target.courseId);
    }
    toast.success('Attendance updated & Passport/Compliance synced');
  };

  const importAttendanceRows = (rows) => {
    const validCourseIds = new Set(courses.map((c) => c.id.toUpperCase()));
    const validStatuses = new Set(['Present', 'Absent', 'Partially Attended']);
    const existingKeys = new Set(
      attendance.map((a) => `${a.employeeId.toUpperCase()}|${a.courseId.toUpperCase()}|${a.sessionDate}`)
    );

    const accepted = [];
    const errors = [];

    rows.forEach((row, idx) => {
      const line = idx + 1;
      const empId = String(row.employeeId || '').trim().toUpperCase();
      const cId = String(row.courseId || '').trim().toUpperCase();
      const status = String(row.status || '').trim();
      const sessionDate = String(row.sessionDate || '').trim();

      if (!empId || !row.employeeName || !cId || !sessionDate || !status) {
        errors.push(`Row ${line}: Missing required field.`);
        return;
      }
      if (!validCourseIds.has(cId)) {
        errors.push(`Row ${line}: Course ID "${cId}" not found in Training Master.`);
        return;
      }
      if (!validStatuses.has(status)) {
        errors.push(`Row ${line}: Invalid status "${status}".`);
        return;
      }
      const dupKey = `${empId}|${cId}|${sessionDate}`;
      if (existingKeys.has(dupKey)) {
        errors.push(`Row ${line}: Duplicate record for ${empId} / ${cId} on ${sessionDate}.`);
        return;
      }
      existingKeys.add(dupKey);
      const matchedCourse = courses.find((c) => c.id.toUpperCase() === cId);
      accepted.push({
        id: `ATT-${Date.now().toString().slice(-4)}-${idx}`,
        employeeId: empId,
        employeeName: row.employeeName.trim(),
        department: row.department?.trim() || 'Construction — Projects',
        entity: row.entity?.trim() || 'Adani Realty',
        courseId: cId,
        courseName: matchedCourse?.name || cId,
        sessionDate,
        mode: matchedCourse?.source === 'Teams Meeting' || matchedCourse?.source === 'eVidyalaya' ? 'Online' : 'Offline',
        status,
        hoursCredited:
          Number(row.hoursCredited) ||
          (status === 'Present' ? matchedCourse?.durationHours || 4 : status === 'Partially Attended' ? 2 : 0),
        source: 'Excel Import',
      });
    });

    if (accepted.length) {
      setAttendance((prev) => [...accepted, ...prev]);
      accepted.forEach((rec) => syncComplianceForAttendance(rec.employeeId, rec.courseId, rec.status));
      appendAudit('Attendance', `Imported ${accepted.length} attendance record(s) from Excel/CSV`, accepted[0].courseId);
      toast.success(`Imported ${accepted.length} attendance record(s) & synced Passports`);
    }
    return { acceptedCount: accepted.length, errors };
  };

  // Learning Effectiveness L1-L4 Capture & Import (LE-01..LE-07, Stage 10)
  const saveEffectivenessRecord = (record) => {
    const cid = record.courseId.trim().toUpperCase();
    const matchedCourse = courses.find((c) => c.id.toUpperCase() === cid);
    const entry = {
      courseId: cid,
      name: matchedCourse?.name || record.name || cid,
      l1: Number(record.l1) || 4.5,
      l2: Number(record.l2) || 85,
      l3: Number(record.l3) || 78,
      l4Impact: record.l4Impact?.trim() || 'Verified productivity improvement',
      roi: record.roi?.toString().includes('%') ? record.roi : `${record.roi || 160}%`,
      owner: record.owner?.trim() || 'HR L&D',
    };
    setEffectivenessRecords((prev) => {
      const exists = prev.some((p) => p.courseId === cid);
      return exists ? prev.map((p) => (p.courseId === cid ? entry : p)) : [entry, ...prev];
    });
    appendAudit('Learning Effectiveness', `Recorded Kirkpatrick L1–L4 evaluation for ${cid}`, cid);
    toast.success(`Effectiveness record saved for ${cid}`);
  };

  const importEffectivenessRows = (rows) => {
    const validIds = new Set(courses.map((c) => c.id.toUpperCase()));
    const errors = [];
    let acceptedCount = 0;

    rows.forEach((r, idx) => {
      const cid = String(r.courseId || '').trim().toUpperCase();
      if (!cid || !validIds.has(cid)) {
        errors.push(`Row ${idx + 1}: Unknown Course ID "${cid}".`);
        return;
      }
      saveEffectivenessRecord({
        courseId: cid,
        l1: r.l1,
        l2: r.l2,
        l3: r.l3,
        l4Impact: r.l4Impact,
        roi: r.roi,
        owner: r.owner,
      });
      acceptedCount += 1;
    });

    return { acceptedCount, errors };
  };

  // Budget
  const updateHrBudget = (entityKey, amountInCr) => {
    const valueInInr = Math.round(Number(amountInCr) * 10000000);
    setHrBudgetOverrides((prev) => ({ ...prev, [entityKey]: valueInInr }));
    appendAudit('Budget & AOP', `Updated HR Annual Budget for ${entityKey} to ₹${amountInCr} Cr`, entityKey);
    toast.success(`HR Annual Budget updated for ${entityKey}`);
  };

  // Compliance
  const sendComplianceReminder = (recordId) => {
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const target = compliance.find((c) => c.id === recordId);
    setCompliance((prev) =>
      prev.map((c) => (c.id === recordId ? { ...c, lastReminder: today } : c))
    );
    if (target) {
      addAlert({
        type: 'Compliance Reminder',
        title: `Follow-up sent to ${target.employeeName}`,
        message: `Mandatory module ${target.courseId} (${target.programName}) due by ${target.dueDate}.`,
        recipient: target.employeeName,
        referenceId: target.courseId,
        severity: 'warning',
      });
      appendAudit('Compliance', `Sent reminder to ${target.employeeName} for ${target.courseId}`, target.courseId);
      toast.success(`Compliance reminder sent to ${target.employeeName}`);
    }
  };

  const markComplianceCompleted = (recordId) => {
    const target = compliance.find((c) => c.id === recordId);
    setCompliance((prev) =>
      prev.map((c) => (c.id === recordId ? { ...c, status: 'Completed' } : c))
    );
    if (target) {
      appendAudit('Compliance', `Marked ${target.employeeName} completed for ${target.courseId}`, target.courseId);
    }
    toast.success('Compliance status updated to Completed');
  };

  // Alerts
  const markAlertRead = (id) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const markAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    toast.success('All notifications marked as read');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCourses(INITIAL_COURSES);
    setLearningNeeds(INITIAL_LEARNING_NEEDS);
    setCalendarEvents(INITIAL_CALENDAR_EVENTS);
    setNominations(INITIAL_NOMINATIONS);
    setReadinessList(
      INITIAL_READINESS.map((r) => ({
        ...r,
        publishedToCalendar: Object.values(r.checklist).filter(Boolean).length >= 7,
      }))
    );
    setAttendance(INITIAL_ATTENDANCE);
    setCompliance(INITIAL_COMPLIANCE);
    setAlerts(INITIAL_ALERTS);
    setEffectivenessRecords(EFFECTIVENESS_DATA.programEffectiveness);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setEntityFilter('All');
    toast.success('Demo data reset to factory baseline');
  };

  // Derived Readiness with live nomination counts (TR-04, TR-05)
  const liveReadinessList = useMemo(() => {
    return readinessList.map((r) => {
      if (r.audienceCategory === 'Mandatory for All') return r;
      const matchingNoms = nominations.filter(
        (n) => n.courseId === r.courseId && n.status !== 'Rejected' && n.status !== 'Withdrawn'
      );
      if (matchingNoms.length > 0) {
        return {
          ...r,
          attendeeCount: matchingNoms.length,
          attendeeSource: `Live nominations (${matchingNoms.length})`,
        };
      }
      return r;
    });
  }, [readinessList, nominations]);

  // Derived Employees with live Attendance hours & Compliance status (Stage 11)
  const liveEmployees = useMemo(() => {
    return EMPLOYEES_DATA.map((emp) => {
      const extraAttendance = attendance.filter(
        (a) =>
          a.employeeId === emp.id &&
          !INITIAL_ATTENDANCE.some((seed) => seed.id === a.id)
      );
      const addedHours = extraAttendance.reduce((sum, a) => sum + (Number(a.hoursCredited) || 0), 0);
      const empCompliance = compliance.filter((c) => c.employeeId === emp.id);
      const allCompliant =
        empCompliance.length > 0
          ? empCompliance.every((c) => c.status === 'Completed')
            ? 'Completed'
            : empCompliance.some((c) => c.status === 'Started')
            ? 'Started'
            : 'Pending'
          : emp.complianceStatus;

      return {
        ...emp,
        totalHours: Number((emp.totalHours + addedHours).toFixed(1)),
        complianceStatus: allCompliant,
      };
    });
  }, [attendance, compliance]);

  const unreadAlertsCount = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts]
  );

  const roleConfig = useMemo(
    () => getRoleConfig(currentUser.rolePill),
    [currentUser.rolePill]
  );

  const permissions = roleConfig.permissions;
  const defaultRoute = roleConfig.defaultRoute;
  const canAccessRoute = (pathname) => isRouteAllowedForRole(currentUser.rolePill, pathname);

  const value = {
    isAuthenticated,
    currentUser,
    roleConfig,
    permissions,
    defaultRoute,
    canAccessRoute,
    signInWithPersona,
    signOut,
    entityFilter,
    setEntityFilter,
    periodFilter,
    setPeriodFilter,
    pillarFilter,
    setPillarFilter,
    courses,
    addCourse,
    importCourses,
    updateCourse,
    toggleCourseStatus,
    learningNeeds,
    createLearningNeed,
    closeLearningNeed,
    calendarEvents,
    nominations,
    addNomination,
    updateNominationStatus,
    withdrawNomination,
    readinessList: liveReadinessList,
    toggleReadinessItem,
    publishReadinessToCalendar,
    attendance,
    updateAttendanceStatus,
    importAttendanceRows,
    compliance,
    sendComplianceReminder,
    markComplianceCompleted,
    alerts,
    unreadAlertsCount,
    markAlertRead,
    markAllAlertsRead,
    addAlert,
    effectivenessRecords,
    saveEffectivenessRecord,
    importEffectivenessRows,
    auditLogs,
    liveEmployees,
    hrBudgetOverrides,
    updateHrBudget,
    resetDemoData,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
