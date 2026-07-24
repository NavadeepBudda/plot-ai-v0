type IrrigationArcMarkProps = {
  className?: string
}

type PlotAILogoProps = {
  className?: string
  light?: boolean
}

export function IrrigationArcMark({ className = "" }: IrrigationArcMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M16 16.25C13.9 10.3 9.1 8.35 5.3 11.35"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M16 16.25C18.1 10.3 22.9 8.35 26.7 11.35"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16.25" r="1.35" fill="currentColor" />
      <path d="M16 17.8V21" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path
        d="M5.25 23C10.9 20.85 21.1 20.85 26.75 23"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function PlotAILogo({ className = "", light = false }: PlotAILogoProps) {
  return (
    <span className={`plotai-logo ${light ? "plotai-logo--light" : ""} ${className}`.trim()}>
      <span className="plotai-logo__mark" aria-hidden="true">
        <IrrigationArcMark />
      </span>
      <span>PlotAI</span>
    </span>
  )
}
