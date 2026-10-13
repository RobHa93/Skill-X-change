import { forwardRef, useId } from 'react'
import { cn } from '../../utils/helpers'

// Beschriftung, Hinweis und Fehler sind per id mit dem Feld verknüpft (Screenreader)
const Input = forwardRef(function Input({ label, error, hint, className = '', id, ...props }, ref) {
  const autoId = useId()
  const inputId = id || autoId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={inputId} className="label">{label}</label>}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'input',
          error && 'border-red-400 focus:ring-red-500 focus:border-red-500',
          className
        )}
        {...props}
      />
      {error && <p id={`${inputId}-error`} className="text-sm text-red-600">{error}</p>}
      {hint && !error && <p id={`${inputId}-hint`} className="text-sm text-gray-600">{hint}</p>}
    </div>
  )
})

export default Input
