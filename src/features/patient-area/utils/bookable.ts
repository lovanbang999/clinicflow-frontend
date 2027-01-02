import { slugOf } from '@/lib/utils/helpers';
import type { BookableDoctor, BookableService } from '../api/types';

const CHILD_AGE = 16;
const FOR_CHILDREN = new Set(['nhi-khoa', 'pediatrics']);

export const isChild = (age: number | null | undefined) => age !== null && age !== undefined && age < CHILD_AGE;

export const treatsChildren = ({ doctorProfile }: BookableDoctor) =>
  doctorProfile?.specialties.some((name) => FOR_CHILDREN.has(slugOf(name))) ?? false;

/** Doctors for children come first for a child. */
export const doctorsFor = (doctors: readonly BookableDoctor[], age: number | null | undefined) =>
  isChild(age) ? [...doctors].sort((a, b) => Number(treatsChildren(b)) - Number(treatsChildren(a))) : [...doctors];

export const longestFast = (services: readonly Pick<BookableService, 'fastingHours'>[]) =>
  Math.max(0, ...services.map(({ fastingHours }) => fastingHours));
