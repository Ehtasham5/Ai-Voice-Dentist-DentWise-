export const CLINIC_TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
] as const;

export const APPOINTMENT_REASON_PRESETS = [
  "Routine Checkup & Cleaning",
  "Tooth Pain or Sensitivity",
  "Teeth Whitening Consultation",
  "Orthodontic Evaluation",
  "Follow-up Visit",
] as const;

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTimeSlot(slot: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(slot.trim());
  if (!match) return slot;

  const hours24 = Number(match[1]);
  const minutes = match[2];
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${minutes} ${period}`;
}

export function isValidClinicTimeSlot(slot: string): boolean {
  return (CLINIC_TIME_SLOTS as readonly string[]).includes(slot.trim());
}

export function isDateInPast(dateStr: string, now: Date = new Date()): boolean {
  const todayStr = toLocalDateString(now);
  return dateStr.trim() < todayStr;
}

export function isTimeSlotInPast(
  dateStr: string,
  slot: string,
  now: Date = new Date(),
): boolean {
  const trimmedDate = dateStr.trim();
  const todayStr = toLocalDateString(now);

  if (trimmedDate < todayStr) return true;
  if (trimmedDate > todayStr) return false;

  const match = /^(\d{2}):(\d{2})$/.exec(slot.trim());
  if (!match) return false;

  const slotMinutes = Number(match[1]) * 60 + Number(match[2]);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return slotMinutes <= currentMinutes;
}
