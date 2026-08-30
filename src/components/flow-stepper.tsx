export function FlowStepper({
  step,
  stepNames,
}: {
  step: number;
  stepNames: string[];
}) {
  return (
    <div className="w-full min-w-0" aria-label={`Step ${step} of ${stepNames.length}`}>
      <div className="flex gap-1.5" aria-hidden="true">
        {stepNames.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
              index < step ? "bg-brand" : "bg-[#dbeafe]"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-[13px] font-semibold text-brand">
        Step {step} of {stepNames.length} · {stepNames[step - 1]}
      </p>
    </div>
  );
}
