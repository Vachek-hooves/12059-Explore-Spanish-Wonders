import {
  budget,
  fuel,
  travelTime,
  split,
  numberValue,
} from '../src/utils/calculations';
import { places, articles, challenges } from '../src/data';
test('budget accounts for nights and per-person daily costs', () => {
  const result = budget({
    people: '2',
    days: '7',
    stay: '95',
    food: '45',
    transport: '18',
    activities: '220',
    other: '80',
  });
  expect(result.total).toBe(1752);
  expect(result.perPerson).toBe(876);
});
test('one day has no overnight accommodation', () => {
  expect(
    budget({
      people: '1',
      days: '1',
      stay: '100',
      food: '0',
      transport: '0',
      activities: '0',
    }).total,
  ).toBe(0);
});
test('fuel supports return journeys and comma decimals', () => {
  const r = fuel({
    distance: '100',
    consumption: '6,5',
    price: '2',
    people: '2',
    round: 'yes',
  });
  expect(r.litres).toBe(13);
  expect(r.total).toBe(26);
  expect(r.perPerson).toBe(13);
});
test('travel time includes every stop', () => {
  expect(
    travelTime({ distance: '100', speed: '50', stops: '2', duration: '15' })
      .total,
  ).toBe(150);
});
test('extra costs only apply to selected travelers', () => {
  const r = split({ people: '4', shared: '640' }, [
    { name: 'Boat', amount: '120', members: [0, 1, 2] },
  ]);
  expect(r.shares).toEqual([200, 200, 200, 160]);
  expect(r.shares.reduce((a, b) => a + b, 0)).toBe(r.total);
});
test('invalid numeric input is rejected', () => {
  ['', 'NaN', 'Infinity', '-1'].forEach(v =>
    expect(() => numberValue(v)).toThrow(),
  );
  expect(() =>
    travelTime({ distance: '1', speed: '0', stops: '0', duration: '0' }),
  ).toThrow();
  expect(() => split({ people: '0', shared: '10' }, [])).toThrow();
});
test('all supplied content has unique ids and valid map coordinates', () => {
  [places, articles, challenges].forEach(list =>
    expect(new Set(list.map(x => x.id)).size).toBe(list.length),
  );
  places.forEach(p => {
    expect(Math.abs(p.latitude)).toBeLessThanOrEqual(90);
    expect(Math.abs(p.longitude)).toBeLessThanOrEqual(180);
  });
  challenges.forEach(p => expect(Number(p.photos_required)).toBeGreaterThan(0));
});

test('split preserves every cent', () => {
  const result = split({ people: '3', shared: '10' }, []);
  expect(result.shares).toEqual([3.34, 3.33, 3.33]);
  expect(result.total).toBe(10);
});
