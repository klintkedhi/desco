import './Stepper.css'

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  /** Testo mostrato al posto del numero, es. "30 s". */
  format?: (value: number) => string
}

/** Selettore numerico con pulsanti − e + grandi, comodo sul telefono. */
export function Stepper({ label, value, min, max, step = 1, onChange, format = String }: StepperProps) {
  return (
    <div className="stepper">
      <span className="field-label">{label}</span>
      <div className="stepper__controls" role="group" aria-label={label}>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={value <= min}
          aria-label={`${label}: diminuisci`}
        >
          −
        </button>
        <output className="stepper__value" aria-live="polite">
          {format(value)}
        </output>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={value >= max}
          aria-label={`${label}: aumenta`}
        >
          +
        </button>
      </div>
    </div>
  )
}
