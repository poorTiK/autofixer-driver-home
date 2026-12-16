import { carData, serviceItemsData } from '../data';
import {
  assessServiceItems,
  createServiceItems,
  describeItem,
  describeLimit,
  summarize,
  type ServiceItem,
} from './service';

const today = new Date(2026, 11, 16);
const mileage = 84_200;

const distanceItem = (remainingKm: number): ServiceItem => ({
  id: 'brakePads',
  name: 'Brake pads',
  distance: { interval: 40_000, lastService: mileage - 40_000 + remainingKm },
});

const daysBefore = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);

const timeItem = (remainingDays: number): ServiceItem => ({
  id: 'technicalInspection',
  name: 'Technical inspection',
  time: { interval: 365, lastService: daysBefore(today, 365 - remainingDays) },
});

const statusOf = (item: ServiceItem) => assessServiceItems([item], mileage, today)[0].limit.status;

describe('status of an item with only a distance limit', () => {
  test.each([
    [-1, 'overdue'],
    [0, 'soon'],
    [1_500, 'soon'],
    [1_501, 'ok'],
  ])('is correct with %i km left', (remainingKm, status) => {
    expect(statusOf(distanceItem(remainingKm))).toBe(status);
  });
});

describe('status of an item with only a time limit', () => {
  test.each([
    [-1, 'overdue'],
    [0, 'soon'],
    [30, 'soon'],
    [31, 'ok'],
  ])('is correct with %i days left', (remainingDays, status) => {
    expect(statusOf(timeItem(remainingDays))).toBe(status);
  });

  test('counts whole calendar days, not hours', () => {
    const item: ServiceItem = {
      id: 'technicalInspection',
      name: 'Technical inspection',
      time: { interval: 1, lastService: new Date(2026, 11, 15, 23, 59) },
    };
    const lateToday = new Date(2026, 11, 16, 23, 59);
    const earlyTomorrow = new Date(2026, 11, 17, 0, 1);

    expect(assessServiceItems([item], mileage, lateToday)[0].limit.remaining).toBe(0);
    expect(assessServiceItems([item], mileage, earlyTomorrow)[0].limit.remaining).toBe(-1);
  });

  test('counts a day with a clock change as one day', () => {
    const item: ServiceItem = {
      id: 'technicalInspection',
      name: 'Technical inspection',
      time: { interval: 365, lastService: new Date(2026, 2, 1) },
    };

    expect(assessServiceItems([item], mileage, new Date(2026, 3, 1))[0].limit.remaining).toBe(334);
  });
});

describe('limit in the row of an item with two limits', () => {
  const oil = (usedKm: number, usedDays: number): ServiceItem => ({
    id: 'oil',
    name: 'Oil',
    distance: { interval: 15_000, lastService: mileage - usedKm },
    time: { interval: 365, lastService: daysBefore(today, usedDays) },
  });
  const limitOf = (item: ServiceItem) => assessServiceItems([item], mileage, today)[0].limit;

  test('is the limit with the worse status', () => {
    expect(limitOf(oil(1_000, 400))).toMatchObject({ unit: 'days', status: 'overdue' });
    expect(limitOf(oil(16_200, 350))).toMatchObject({ unit: 'km', status: 'overdue' });
  });

  test('prefers the worse status to the larger used part', () => {
    // 13,600 of 15,000 km is 91% and soon. 334 of 365 days is 92% and ok.
    expect(limitOf(oil(13_600, 334))).toMatchObject({ unit: 'km', status: 'soon' });
  });

  test('is the limit with the larger used part when the status is the same', () => {
    expect(limitOf(oil(3_000, 200))).toMatchObject({ unit: 'days', status: 'ok' });
    expect(limitOf(oil(12_000, 200))).toMatchObject({ unit: 'km', status: 'ok' });
  });

  test('is the distance when the status and the used part are the same', () => {
    expect(limitOf(oil(0, 0))).toMatchObject({ unit: 'km', status: 'ok' });
  });
});

describe('sort order', () => {
  const item = (name: string, interval: number, used: number): ServiceItem => ({
    id: 'brakePads',
    name,
    distance: { interval, lastService: mileage - used },
  });
  const namesOf = (items: ServiceItem[]) =>
    assessServiceItems(items, mileage, today).map(({ item }) => item.name);

  test('puts overdue first, then soon, then ok', () => {
    const items = [
      item('ok', 40_000, 38_000),
      item('soon', 10_000, 9_000),
      item('overdue', 10_000, 10_001),
    ];
    expect(namesOf(items)).toEqual(['overdue', 'soon', 'ok']);
  });

  test('puts the larger used part first when the status is the same', () => {
    expect(namesOf([item('20%', 10_000, 2_000), item('50%', 40_000, 20_000)])).toEqual(['50%', '20%']);
  });

  test('keeps the order in the data when the used part is the same', () => {
    expect(namesOf([item('first', 10_000, 0), item('second', 40_000, 0)])).toEqual(['first', 'second']);
  });
});

describe('summary', () => {
  const summaryOf = (...remainingKm: number[]) =>
    summarize(assessServiceItems(remainingKm.map(distanceItem), mileage, today));

  test('counts the overdue and soon items together, and has the worst status', () => {
    expect(summaryOf(-1, 0, 20_000)).toEqual({ status: 'overdue', text: '2 things need attention' });
  });

  test('uses the singular for one item', () => {
    expect(summaryOf(20_000, 1_500)).toEqual({ status: 'soon', text: '1 thing needs attention' });
  });

  test('says that the car is OK only when every item is ok', () => {
    expect(summaryOf(1_501, 20_000)).toEqual({ status: 'ok', text: 'Your car is OK' });
  });
});

describe('data at launch', () => {
  // The second date has a leap day and a clock change in the days before it.
  test.each([today, new Date(2028, 3, 10)])('gives the same list and summary on %s', (launch) => {
    const assessed = assessServiceItems(
      createServiceItems(serviceItemsData, launch),
      carData.mileage,
      launch,
    );

    expect(assessed.map(({ item, limit }) => [item.name, limit.status, describeLimit(limit)])).toEqual([
      ['Oil', 'overdue', 'Overdue by 1,200 km'],
      ['Technical inspection', 'soon', 'Due in 20 days'],
      ['Tyres', 'ok', 'Due in 15,800 km'],
      ['Brake pads', 'ok', 'Due in 17,800 km'],
    ]);
    expect(summarize(assessed)).toEqual({ status: 'overdue', text: '2 things need attention' });
  });
});

describe('text of a limit', () => {
  const textOf = (item: ServiceItem) =>
    describeLimit(assessServiceItems([item], mileage, today)[0].limit);

  test('uses the singular for one day', () => {
    expect(textOf(timeItem(1))).toBe('Due in 1 day');
    expect(textOf(timeItem(-1))).toBe('Overdue by 1 day');
  });
});

describe('sentence for the screen reader', () => {
  const sentenceOf = (item: ServiceItem) =>
    describeItem(assessServiceItems([item], mileage, today)[0]);

  test('includes the status one time', () => {
    expect(sentenceOf(distanceItem(-1_200))).toBe('Brake pads: overdue by 1,200 km.');
    expect(sentenceOf(timeItem(20))).toBe('Technical inspection: soon, due in 20 days.');
    expect(sentenceOf(distanceItem(17_800))).toBe('Brake pads: ok, due in 17,800 km.');
  });
});
