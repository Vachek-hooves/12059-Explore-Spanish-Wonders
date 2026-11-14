export function numberValue(value: string) {
  const n = Number(value.trim().replace(',', '.'));
  if (!value.trim() || !Number.isFinite(n) || n < 0) {
    throw new Error('Enter a valid positive number in every required field.');
  }
  return n;
}
export function positiveInteger(value: string) {
  const n = numberValue(value);
  if (!Number.isInteger(n) || n < 1 || n > 10000) {
    throw new Error(
      'People and days must be whole numbers between 1 and 10,000.',
    );
  }
  return n;
}
export function budget(values: Record<string, string>) {
  const people = positiveInteger(values.people);
  const days = positiveInteger(values.days);
  const parts = [
    { label: 'Stay', value: numberValue(values.stay) * Math.max(0, days - 1) },
    { label: 'Food', value: numberValue(values.food) * people * days },
    {
      label: 'Transport',
      value: numberValue(values.transport) * people * days,
    },
    { label: 'Activities', value: numberValue(values.activities) },
    {
      label: 'Other',
      value: values.other?.trim() ? numberValue(values.other) : 0,
    },
  ];
  const total = parts.reduce((a, b) => a + b.value, 0);
  return { total, perPerson: total / people, perDay: total / days, parts };
}
export function fuel(values: Record<string, string>) {
  const distance =
    numberValue(values.distance) * (values.round === 'yes' ? 2 : 1);
  const litres = (distance * numberValue(values.consumption)) / 100;
  const total = litres * numberValue(values.price);
  return {
    total,
    litres,
    distance,
    perPerson: total / positiveInteger(values.people),
  };
}
export function travelTime(values: Record<string, string>) {
  const distance = numberValue(values.distance);
  const speed = numberValue(values.speed);
  const stops = numberValue(values.stops);
  if (speed === 0 || !Number.isInteger(stops)) {
    throw new Error(
      'Speed must be greater than zero and stops must be a whole number.',
    );
  }
  const driving = (distance / speed) * 60;
  const stopping = stops * numberValue(values.duration);
  return { total: driving + stopping, driving, stopping };
}
export type Extra = { name: string; amount: string; members: number[] };
export function split(values: Record<string, string>, extras: Extra[]) {
  const people = positiveInteger(values.people);
  const shared = numberValue(values.shared);
  const cents = Array.from({ length: people }, () => 0);
  const allocate = (amount: number, members: number[]) => {
    const rounded = Math.round(amount * 100);
    const base = Math.floor(rounded / members.length);
    const remainder = rounded % members.length;
    members.forEach((member, index) => {
      cents[member] += base + (index < remainder ? 1 : 0);
    });
  };
  allocate(
    shared,
    Array.from({ length: people }, (_, index) => index),
  );
  extras.forEach(extra => {
    if (
      !extra.name.trim() ||
      !extra.members.length ||
      new Set(extra.members).size !== extra.members.length ||
      extra.members.some(i => !Number.isInteger(i) || i < 0 || i >= people)
    ) {
      throw new Error('Name each extra cost and select its participants.');
    }
    allocate(numberValue(extra.amount), extra.members);
  });
  return {
    total: cents.reduce((sum, n) => sum + n, 0) / 100,
    base: shared / people,
    shares: cents.map(n => n / 100),
  };
}
export const money = (n: number) =>
  '€' +
  n.toLocaleString('en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const duration = (minutes: number) =>
  `${Math.floor(Math.round(minutes) / 60)}h ${String(
    Math.round(minutes) % 60,
  ).padStart(2, '0')}m`;
