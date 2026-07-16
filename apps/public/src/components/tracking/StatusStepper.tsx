interface StatusStepperProps {
  currentStep: number; // 0=programado, 1=a recolección, 2=recogida, 3=en ruta, 4=entregado
}

const steps = ["Programado", "A recolección", "Recogida", "En ruta", "Entregado"];

export default function StatusStepper({ currentStep }: StatusStepperProps) {
  return (
    <div className="flex items-center w-full">
      {steps.map((label, index) => (
        <div key={label} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors
                ${
                  index <= currentStep
                    ? "bg-aragon-blue border-aragon-blue text-white"
                    : "bg-white border-aragon-silver-light text-aragon-silver"
                }`}
            >
              {index < currentStep ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                index + 1
              )}
            </div>
            <span
              className={`mt-1 text-xs font-medium whitespace-nowrap
                ${index <= currentStep ? "text-aragon-blue" : "text-aragon-silver"}`}
            >
              {label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`flex-1 h-0.5 mx-2 mt-[-1rem]
                ${index < currentStep ? "bg-aragon-blue" : "bg-aragon-silver-light"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
