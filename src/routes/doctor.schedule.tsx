import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { Clock, CalendarDays, Check, Save, Trash2 } from "lucide-react";

export const Route = createFileRoute("/doctor/schedule")({
  component: DoctorSchedule,
  head: () => ({ meta: [{ title: "Schedule — Pet-Wet" }] }),
});

// Generate standard 30-minute time slots from 09:00 AM to 05:00 PM
const ALL_SLOTS = (() => {
  const slots: string[] = [];
  for (let h = 9; h <= 16; h++) {
    for (const m of [0, 30]) {
      const hour12 = h > 12 ? h - 12 : h;
      const ampm = h >= 12 ? "PM" : "AM";
      const hourStr = hour12.toString().padStart(2, "0");
      const minStr = m.toString().padStart(2, "0");
      slots.push(`${hourStr}:${minStr} ${ampm}`);
    }
  }
  // Add 5:00 PM as the last slot
  slots.push("05:00 PM");
  return slots;
})();

function DoctorSchedule() {
  const { user, doctors, slots, updateSlots } = useAppState();
  const me = doctors.find((d) => d.email === user?.email) || doctors[0];

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Get currently saved slots for the selected date
  const savedSlotEntry = slots.find(
    (s) => s.doctorId === me?.id && s.date === selectedDate
  );
  const [selectedSlots, setSelectedSlots] = useState<string[]>(
    savedSlotEntry?.slots || []
  );

  // Sync selectedSlots when date or saved data changes
  const currentSavedSlots = useMemo(
    () =>
      slots.find((s) => s.doctorId === me?.id && s.date === selectedDate)
        ?.slots || [],
    [slots, me?.id, selectedDate]
  );

  // When the date changes, reset to whatever is saved for that date
  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    const entry = slots.find(
      (s) => s.doctorId === me?.id && s.date === newDate
    );
    setSelectedSlots(entry?.slots || []);
    setSaveSuccess(false);
  };

  const toggleSlot = (slot: string) => {
    setSaveSuccess(false);
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const selectAll = () => {
    setSaveSuccess(false);
    setSelectedSlots([...ALL_SLOTS]);
  };

  const clearAll = () => {
    setSaveSuccess(false);
    setSelectedSlots([]);
  };

  const handleSave = async () => {
    if (!me) return;
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await updateSlots(me.id, selectedDate, selectedSlots);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save slots:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = useMemo(() => {
    if (selectedSlots.length !== currentSavedSlots.length) return true;
    const sorted1 = [...selectedSlots].sort();
    const sorted2 = [...currentSavedSlots].sort();
    return sorted1.some((s, i) => s !== sorted2[i]);
  }, [selectedSlots, currentSavedSlots]);

  // Get the formatted display date
  const displayDate = new Date(selectedDate + "T00:00:00").toLocaleDateString(
    "en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }
  );

  return (
    <AppShell requiredRole="doctor">
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[#f8fafc]" />

      <div className="max-w-[1000px] mx-auto space-y-8 pb-10">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Manage Schedule
          </h1>
          <p className="text-sm text-slate-500">
            Select a date and choose your available time slots for patients
          </p>
        </div>

        {/* Date Picker Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-lg">
                <CalendarDays className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Selected Date
                </p>
                <p className="text-lg font-bold text-slate-900">
                  {displayDate}
                </p>
              </div>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              min={new Date().toISOString().slice(0, 10)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-all duration-300 focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>

        {/* Slot Grid */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Time Slots</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {selectedSlots.length} of {ALL_SLOTS.length} selected
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={selectAll}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-600 bg-white transition-all duration-300 hover:bg-slate-50 hover:scale-105 active:scale-95"
              >
                Select All
              </button>
              <button
                onClick={clearAll}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-500 bg-white transition-all duration-300 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200 hover:scale-105 active:scale-95"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {ALL_SLOTS.map((slot) => {
              const isSelected = selectedSlots.includes(slot);
              return (
                <button
                  key={slot}
                  onClick={() => toggleSlot(slot)}
                  className={`relative flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all duration-300 active:scale-95 ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-lg shadow-slate-300 scale-[1.02]"
                      : "bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 hover:scale-[1.02]"
                  }`}
                >
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0" />
                  )}
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save Bar */}
        <div
          className={`sticky bottom-6 rounded-2xl border p-5 shadow-xl flex items-center justify-between transition-all duration-500 ${
            hasChanges
              ? "border-blue-200 bg-blue-50/80 backdrop-blur-sm"
              : saveSuccess
                ? "border-emerald-200 bg-emerald-50/80 backdrop-blur-sm"
                : "border-slate-200 bg-white/80 backdrop-blur-sm"
          }`}
        >
          <div className="flex items-center gap-3">
            {saveSuccess ? (
              <>
                <div className="h-8 w-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                  <Check className="h-4 w-4" />
                </div>
                <p className="text-sm font-bold text-emerald-700">
                  Schedule saved successfully!
                </p>
              </>
            ) : (
              <>
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center ${hasChanges ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"}`}
                >
                  <Save className="h-4 w-4" />
                </div>
                <p
                  className={`text-sm font-bold ${hasChanges ? "text-blue-700" : "text-slate-400"}`}
                >
                  {hasChanges
                    ? `${selectedSlots.length} slot${selectedSlots.length !== 1 ? "s" : ""} selected — save to publish`
                    : "No unsaved changes"}
                </p>
              </>
            )}
          </div>
          <button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 active:scale-95 ${
              hasChanges
                ? "bg-slate-900 text-white shadow-lg hover:scale-105 hover:shadow-xl"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            {isSaving ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Schedule
              </>
            )}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
