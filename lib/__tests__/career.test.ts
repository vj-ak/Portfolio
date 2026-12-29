import { describe, expect, it } from 'vitest';
import { careerTime, fillExperience } from '@/lib/career';

const on = (iso: string) => fillExperience('{years}+ | {experience}', Date.parse(iso));

describe('careerTime', () => {
  it('runs to the second, in India time', () => {
    expect(careerTime(Date.parse('2026-12-29T17:20:38+05:30'))).toEqual({
      years: 4, months: 4, days: 6, hours: 17, minutes: 20, seconds: 38,
    });
  });

  it('counts days across a month end and resets them on the 23rd', () => {
    expect(careerTime(Date.parse('2027-03-01T09:00:00+05:30'))).toMatchObject({ months: 6, days: 6 });
    expect(careerTime(Date.parse('2027-03-22T23:59:59+05:30'))).toMatchObject({ months: 6, days: 27 });
    expect(careerTime(Date.parse('2027-03-23T00:00:00+05:30'))).toMatchObject({ months: 7, days: 0, seconds: 0 });
  });
});

describe('fillExperience', () => {
  it('counts completed years and months from 23 August 2022', () => {
    expect(on('2026-12-29T12:00:00+05:30')).toBe('4+ | 4 years 4 months');
    expect(on('2026-12-22T12:00:00+05:30')).toBe('4+ | 4 years 3 months');
    expect(on('2023-09-23T12:00:00+05:30')).toBe('1+ | 1 year 1 month');
  });

  it('turns over at midnight in India on the anniversary', () => {
    expect(on('2027-08-22T23:59:00+05:30')).toBe('4+ | 4 years 11 months');
    expect(on('2027-08-23T00:00:00+05:30')).toBe('5+ | 5 years');
  });

  it('leaves other text alone', () => {
    expect(fillExperience('30%')).toBe('30%');
    expect(fillExperience('{team} lead')).toBe('{team} lead');
  });
});
