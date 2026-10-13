import { forwardRef, useId } from 'react'
import { cn } from '../../utils/helpers'

const Select = forwardRef(function Select({ label, error, hint, options = [], placeholder, className = '', id, ...props }, ref) {
  const autoId = useId()
  const selectId = id || autoId
  const describedBy = error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined

  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={selectId} className="label">{label}</label>}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'input bg-white',
          error && 'border-red-400 focus:ring-red-500 focus:border-red-500',
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p id={`${selectId}-error`} className="text-sm text-red-600">{error}</p>}
      {hint && !error && <p id={`${selectId}-hint`} className="text-sm text-gray-600">{hint}</p>}
    </div>
  )
})

export default Select
