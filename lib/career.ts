/** First working day, counted from midnight in India. */
export const CAREER_START = '2022-08-23';

const INDIA_OFFSET = 5.5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export type CareerTime = Record<'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds', number>;

/** Time worked since CAREER_START, in calendar units. */
export function careerTime(now: number = Date.now()): CareerTime {
  const [startYear, startMonth, startDay] = CAREER_START.split('-').map(Number);
  // India keeps one offset all year, so a shifted clock can be read as UTC.
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const local = new Date(Math.max(now + INDIA_OFFSET, start));

  const total =
    (local.getUTCFullYear() - startYear) * 12 +
    (local.getUTCMonth() + 1 - startMonth) -
    (local.getUTCDate() < startDay ? 1 : 0);
  const lastTurn = Date.UTC(startYear, startMonth - 1 + total, startDay);

  return {
    years: Math.floor(total / 12),
    months: total % 12,
    days: Math.floor((local.getTime() - lastTurn) / DAY),
    hours: local.getUTCHours(),
    minutes: local.getUTCMinutes(),
    seconds: local.getUTCSeconds(),
  };
}

/** A metric with this value is drawn as a running counter (LiveExperience). */
export const LIVE_EXPERIENCE = '{live}';

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

export function experienceLength({ years, months }: CareerTime): string {
  return [years > 0 && count(years, 'year'), (months > 0 || years === 0) && count(months, 'month')]
    .filter(Boolean)
    .join(' ');
}

/**
 * Fills the experience placeholders that profile stats may carry: `{years}` is the completed
 * years ("4") and `{experience}` the years and months ("4 years 4 months"). `{live}` reads as
 * `{experience}` anywhere it can't run.
 */
export function fillExperience(text: string, now?: number): string {
  if (!text.includes('{')) return text;
  const time = careerTime(now);
  const length = experienceLength(time);
  return text
    .replaceAll('{years}', String(time.years))
    .replaceAll('{experience}', length)
    .replaceAll(LIVE_EXPERIENCE, length);
}
