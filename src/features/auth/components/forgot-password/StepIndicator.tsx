interface StepIndicatorProps {
  currentIndex: number;
  totalSteps?: number;
}

export function StepIndicator({ currentIndex, totalSteps = 3 }: StepIndicatorProps) {
  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: totalSteps }, (_, i) => (
        <span
          key={i}
          className={[
            'h-2 rounded-full transition-all duration-300',
            i === currentIndex
              ? 'w-6 bg-primary'
              : i < currentIndex
                ? 'w-2 bg-primary'
                : 'w-2 bg-fill-strong',
          ].join(' ')}
        />
      ))}
    </div>
  );
}
