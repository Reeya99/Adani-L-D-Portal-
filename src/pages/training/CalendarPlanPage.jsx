import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Users } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PageHeader } from '../../components/ui/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge, statusToTone } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { usePortal } from '../../context/PortalContext';

function buildMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startDow = (firstDay.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
  const startDate = new Date(year, monthIndex, 1 - startDow);
  const cells = [];
  for (let i = 0; i < 35; i += 1) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    cells.push({
      iso: `${yyyy}-${mm}-${dd}`,
      day: d.getDate(),
      inMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

function eventPillStyle(categoryType) {
  if (categoryType === 'Mandatory for all') {
    return 'bg-[#FCEBF0] text-[#A31B4B] border-l-[3px] border-[#BC205B]';
  }
  if (categoryType === 'Offline / classroom') {
    return 'bg-[#E5F2FB] text-[#006AA3] border-l-[3px] border-[#0077B6]';
  }
  return 'bg-[#F2ECFA] text-[#5F398F] border-l-[3px] border-[#643B94]';
}

export function CalendarPlanPage() {
  const { calendarEvents, entityFilter } = usePortal();

  const [currentDate, setCurrentDate] = useState(new Date(2027, 0, 1)); // January 2027 (exact Figma reference)
  const [viewMode, setViewMode] = useState('Month'); // 'Month' | 'List'
  const [selectedEvent, setSelectedEvent] = useState(null);

  const year = currentDate.getFullYear();
  const monthIdx = currentDate.getMonth();
  const monthTitle = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const scopedEvents = useMemo(
    () =>
      calendarEvents.filter(
        (e) => entityFilter === 'All' || e.entity === 'All' || e.entity === entityFilter
      ),
    [calendarEvents, entityFilter]
  );

  const monthEvents = useMemo(() => {
    const prefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
    return scopedEvents
      .filter((e) => e.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [scopedEvents, year, monthIdx]);

  const gridCells = useMemo(() => buildMonthGrid(year, monthIdx), [year, monthIdx]);

  const thisWeekEvents = useMemo(() => {
    const janWindow = monthEvents.filter((e) => e.date >= '2027-01-11' && e.date <= '2027-01-17');
    return janWindow.length ? janWindow : monthEvents.slice(0, 3);
  }, [monthEvents]);

  const shiftMonth = (delta) => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <PageWrapper>
      <PageHeader
        eyebrow="TRAINING PLAN"
        title={monthTitle}
        subtitle="Only programmes with readiness complete are published here."
        rightContent={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="w-10 h-10 rounded-full bg-white border border-[#DEDAD0] flex items-center justify-center text-[#17172B] hover:bg-[#FAF8F4] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentDate(new Date(2027, 0, 1))}
              className="h-10 px-5 rounded-full bg-white border border-[#DEDAD0] text-[13px] font-semibold text-[#17172B] hover:bg-[#FAF8F4] cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="w-10 h-10 rounded-full bg-white border border-[#DEDAD0] flex items-center justify-center text-[#17172B] hover:bg-[#FAF8F4] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center bg-[#EBE7DF] p-1 rounded-full border border-[#E0DCD4] ml-1">
              {['Month', 'List'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-4 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer ${
                    viewMode === mode ? 'bg-[#17172B] text-white' : 'text-[#525568]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Calendar Grid / List */}
        <div className="lg:col-span-9">
          {viewMode === 'Month' ? (
            <div className="bg-white rounded-2xl border border-[#E8E4DC] overflow-hidden shadow-[0_1px_2px_rgba(23,23,43,0.03)]">
              <div className="grid grid-cols-7 border-b border-[#EFECE6]">
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((dow) => (
                  <div
                    key={dow}
                    className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]"
                  >
                    {dow}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-[#F1EFE9]">
                {gridCells.map((cell) => {
                  const dayEvents = scopedEvents.filter((e) => e.date === cell.iso);
                  const isTodayMarker = cell.iso === '2027-01-08';
                  return (
                    <div
                      key={cell.iso}
                      className={`min-h-[112px] p-2.5 flex flex-col gap-1.5 ${
                        cell.inMonth ? 'bg-white' : 'bg-[#FAF9F6]/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        {isTodayMarker ? (
                          <span className="w-6 h-6 rounded-full adani-gradient text-white text-[12px] font-bold flex items-center justify-center">
                            {cell.day}
                          </span>
                        ) : (
                          <span
                            className={`text-[13px] font-semibold tabular-nums ${
                              cell.inMonth ? 'text-[#17172B]' : 'text-[#B2B4C2]'
                            }`}
                          >
                            {cell.day}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        {dayEvents.map((evt) => (
                          <button
                            key={evt.id}
                            type="button"
                            onClick={() => setSelectedEvent(evt)}
                            className={`w-full text-left px-2 py-1 rounded-md text-[11.5px] font-semibold truncate transition-opacity hover:opacity-85 cursor-pointer ${eventPillStyle(
                              evt.categoryType
                            )}`}
                          >
                            {evt.shortTitle}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {monthEvents.length === 0 ? (
                <Card>
                  <p className="text-[13.5px] text-[#646778]">No published sessions for {monthTitle}.</p>
                </Card>
              ) : (
                monthEvents.map((evt) => (
                  <Card
                    key={evt.id}
                    hoverable
                    onClick={() => setSelectedEvent(evt)}
                    className="cursor-pointer flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#E8E4DC] flex flex-col text-center shrink-0">
                        <div className="adani-gradient text-white text-[10px] font-bold py-0.5 uppercase">
                          {new Date(`${evt.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short' })}
                        </div>
                        <div className="flex-1 flex items-center justify-center text-[15px] font-extrabold text-[#17172B]">
                          {new Date(`${evt.date}T00:00:00`).getDate()}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11.5px] font-bold text-[#0077B6]">{evt.courseId}</span>
                          <Badge tone={statusToTone(evt.categoryType)}>{evt.categoryType}</Badge>
                        </div>
                        <div className="text-[15px] font-bold text-[#17172B] mt-0.5">{evt.title}</div>
                        <div className="text-[12.5px] text-[#646778]">
                          {evt.time} · {evt.location} · {evt.enrolled}/{evt.seats} seats
                        </div>
                      </div>
                    </div>
                    <Badge tone={statusToTone(evt.status)}>{evt.status}</Badge>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: THIS WEEK + KEY + THIS MONTH */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C]">
              THIS WEEK
            </div>
            <h3 className="mt-1 text-[17px] font-bold text-[#17172B]">11 – 17 January</h3>

            <div className="mt-4 divide-y divide-[#F1EFE9]">
              {thisWeekEvents.map((evt) => {
                const dt = new Date(`${evt.date}T00:00:00`);
                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => setSelectedEvent(evt)}
                    className="w-full text-left py-3 first:pt-1 last:pb-1 flex items-start gap-3 hover:bg-[#FAF9F6] rounded-lg px-1 -mx-1 cursor-pointer"
                  >
                    <div className="w-11 h-12 rounded-xl overflow-hidden border border-[#E8E4DC] flex flex-col text-center shrink-0">
                      <div className="adani-gradient text-white text-[9.5px] font-bold py-0.5 uppercase">
                        {dt.toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                      <div className="flex-1 flex items-center justify-center text-[15px] font-extrabold text-[#17172B] bg-white">
                        {dt.getDate()}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-bold text-[#17172B] truncate">{evt.title}</div>
                      <div className="text-[12px] text-[#646778] mt-0.5">
                        {evt.mode} · {evt.location.split('·')[0].trim()} · {evt.seats} seats
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C] mb-3">
              KEY
            </div>
            <div className="space-y-2.5 text-[13px] font-medium text-[#17172B]">
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded bg-[#BC205B] shrink-0" />
                <span>Mandatory for all</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded bg-[#0077B6] shrink-0" />
                <span>Offline / classroom</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3.5 h-3.5 rounded bg-[#643B94] shrink-0" />
                <span>Online / virtual</span>
              </div>
            </div>
          </Card>

          <div className="rounded-2xl adani-gradient p-5 text-white relative overflow-hidden">
            <div className="pointer-events-none -top-10 -right-10 absolute w-32 h-32 rounded-full border-[16px] border-white/10" />
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/80">
              THIS MONTH
            </div>
            <div className="mt-1.5 text-[28px] font-extrabold leading-none">
              {monthEvents.length} Sessions
            </div>
            <p className="mt-1.5 text-[12.5px] text-white/85">
              {monthEvents.reduce((s, e) => s + (e.enrolled || 0), 0).toLocaleString('en-IN')} enrolled learners across published batches.
            </p>
          </div>
        </div>
      </div>

      {/* Event Details Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || ''}
        subtitle={`${selectedEvent?.courseId || ''} · ${selectedEvent?.date || ''} · ${selectedEvent?.time || ''}`}
        maxWidth="max-w-md"
        footer={
          <Button variant="primary" onClick={() => setSelectedEvent(null)}>
            Close
          </Button>
        }
      >
        {selectedEvent && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap gap-2">
              <Badge tone={statusToTone(selectedEvent.categoryType)}>{selectedEvent.categoryType}</Badge>
              <Badge tone={statusToTone(selectedEvent.status)}>{selectedEvent.status}</Badge>
              <Badge tone="neutral">{selectedEvent.entity}</Badge>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E4DC] space-y-2.5 text-[13px]">
              <div className="flex items-center gap-2 text-[#17172B]">
                <MapPin className="w-4 h-4 text-[#0077B6]" />
                <span>Venue / Platform: <strong>{selectedEvent.location}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-[#17172B]">
                <Users className="w-4 h-4 text-[#643B94]" />
                <span>
                  Enrolment: <strong>{selectedEvent.enrolled}</strong> / {selectedEvent.seats} seats
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  );
}
