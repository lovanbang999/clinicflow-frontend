'use client';

import { DateInput } from './DateInput';
import { Stepper } from './Stepper';

interface DayStepperProps {
  /** `yyyy-MM-dd`. */
  value: string;
  onValueChange: (day: string) => void;
  /** The day before and the day after. */
  previous: string;
  next: string;
  labels: { day: string; previous: string; next: string };
}

/** Goes through a calendar day by day, or straight to one. */
export function DayStepper({ value, onValueChange, previous, next, labels }: DayStepperProps) {
  return (
    <Stepper
      labels={labels}
      onPrevious={() => onValueChange(previous)}
      onNext={() => onValueChange(next)}
      className="max-sm:w-full max-sm:flex-none"
    >
      <DateInput
        aria-label={labels.day}
        value={value}
        // Emptying the box is not a day to go to
        onValueChange={(day) => day && onValueChange(day)}
        className="w-40 max-sm:flex-1"
      />
    </Stepper>
  );
}
