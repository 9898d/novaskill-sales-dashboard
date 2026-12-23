import { describe, expect, it } from 'vitest';
import { calculateShift, calculateStaff, growth, ratio } from './calculations';

describe('Расчёты отчёта', () => {
  it('считает рост и соотношение', () => {
    expect(growth(92, 176)).toBeCloseTo(91.304);
    expect(growth(9, 18)).toBe(100);
    expect(ratio(176, 18)).toBeCloseTo(9.778);
  });

  it('считает баланс для семи менеджеров', () => {
    const shift = calculateShift(7);
    expect(shift).toMatchObject({ capacity: 49, difference: 1, status: 'Баланс' });
    expect(shift.perManager).toBeCloseTo(6.857);
    expect(shift.utilization).toBeCloseTo(97.959);
  });

  it('учитывает дефицит и резерв по всему диапазону', () => {
    for (let managers = 1; managers <= 16; managers++) {
      const shift = calculateShift(managers);
      expect(shift.difference).toBe(managers * 7 - 48);
      expect(shift.status).toBe(managers < 7 ? 'Дефицит' : managers === 7 ? 'Баланс' : 'Резерв');
    }
  });

  it('округляет численность вверх', () => {
    expect(calculateStaff()).toEqual({ minimum: 7, weeklyShifts: 49, sixDays: 9, fiveDays: 10, withReserve: 12 });
  });
});
