import { staffing } from './data';

export const growth = (first: number, last: number) => (last / first - 1) * 100;
export const ratio = (warm: number, hot: number) => warm / hot;

export function calculateShift(managers: number) {
  const capacity = managers * staffing.hoursPerShift;
  const difference = capacity - staffing.dailyHours;
  const minimum = Math.ceil(staffing.dailyHours / staffing.hoursPerShift);
  return {
    perManager: staffing.dailyHours / managers,
    capacity,
    utilization: staffing.dailyHours / capacity * 100,
    difference,
    status: managers < minimum ? 'Дефицит' : managers === minimum ? 'Баланс' : 'Резерв',
  };
}

export function calculateStaff() {
  const minimum = Math.ceil(staffing.dailyHours / staffing.hoursPerShift);
  const weeklyShifts = minimum * staffing.daysPerWeek;
  const sixDays = Math.ceil(weeklyShifts / 6);
  const fiveDays = Math.ceil(weeklyShifts / 5);
  return { minimum, weeklyShifts, sixDays, fiveDays, withReserve: Math.ceil(fiveDays * (1 + staffing.reserve)) };
}
