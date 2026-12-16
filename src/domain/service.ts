export type Status = 'overdue' | 'soon' | 'ok';

export type ServiceItem = {
  id: 'oil' | 'brakePads' | 'technicalInspection' | 'tyres';
  name: string;
  distance?: { interval: number; lastService: number };
  time?: { interval: number; lastService: Date };
};

export type ServiceItemData = Omit<ServiceItem, 'time'> & {
  time?: { interval: number; lastServiceDaysAgo: number };
};

export type Limit = { unit: 'km' | 'days'; status: Status; remaining: number; usedPart: number };

export type AssessedItem = { item: ServiceItem; limit: Limit };

export type Summary = { status: Status; text: string; next?: string };

const SEVERITY: Record<Status, number> = { overdue: 2, soon: 1, ok: 0 };
const SOON = { km: 1_500, days: 30 };
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// UTC, because a local day has 23 or 25 hours when the clock changes.
const calendarDay = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;

function toLimit(unit: Limit['unit'], interval: number, used: number): Limit {
  const remaining = interval - used;
  const status = remaining < 0 ? 'overdue' : remaining <= SOON[unit] ? 'soon' : 'ok';
  return { unit, status, remaining, usedPart: used / interval };
}

const byUrgency = (a: Limit, b: Limit) =>
  SEVERITY[b.status] - SEVERITY[a.status] || b.usedPart - a.usedPart;

export function createServiceItems(data: ServiceItemData[], today: Date): ServiceItem[] {
  return data.map(({ time, ...item }) => {
    if (!time) return item;
    const lastService = new Date(today);
    lastService.setDate(today.getDate() - time.lastServiceDaysAgo);
    return { ...item, time: { interval: time.interval, lastService } };
  });
}

export function assessServiceItems(
  items: ServiceItem[],
  mileage: number,
  today: Date,
): AssessedItem[] {
  const assessed = items.map((item) => {
    // The sort is stable, so the distance is first when the limits are equal.
    const limits: Limit[] = [];
    if (item.distance) {
      limits.push(toLimit('km', item.distance.interval, mileage - item.distance.lastService));
    }
    if (item.time) {
      const usedDays = calendarDay(today) - calendarDay(item.time.lastService);
      limits.push(toLimit('days', item.time.interval, usedDays));
    }
    return { item, limit: limits.sort(byUrgency)[0] };
  });
  return assessed.sort((a, b) => byUrgency(a.limit, b.limit));
}

export function markDone(
  items: ServiceItem[],
  id: ServiceItem['id'],
  mileage: number,
  today: Date,
): ServiceItem[] {
  return items.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      distance: item.distance && { ...item.distance, lastService: mileage },
      time: item.time && { ...item.time, lastService: today },
    };
  });
}

export function summarize(assessed: AssessedItem[]): Summary {
  const statuses = assessed.map(({ limit }) => limit.status);
  const count = statuses.filter((status) => status !== 'ok').length;
  if (count === 0) {
    const { item, limit } = assessed[0];
    const next = `Next: ${item.name.toLowerCase()} in ${formatRemaining(limit)}`;
    return { status: 'ok', text: 'Your car is OK', next };
  }
  return {
    status: statuses.includes('overdue') ? 'overdue' : 'soon',
    text: count === 1 ? '1 thing needs attention' : `${count} things need attention`,
  };
}

export const formatKm = (km: number) => `${km.toLocaleString('en-US')} km`;

const formatDays = (days: number) => `${days.toLocaleString('en-US')} ${days === 1 ? 'day' : 'days'}`;

const formatRemaining = ({ unit, remaining }: Limit) =>
  (unit === 'km' ? formatKm : formatDays)(Math.abs(remaining));

export function describeLimit(limit: Limit): string {
  const amount = formatRemaining(limit);
  return limit.remaining < 0 ? `Overdue by ${amount}` : `Due in ${amount}`;
}

export function describeItem({ item, limit }: AssessedItem): string {
  const text = describeLimit(limit).toLowerCase();
  return `${item.name}: ${limit.status === 'overdue' ? text : `${limit.status}, ${text}`}.`;
}
