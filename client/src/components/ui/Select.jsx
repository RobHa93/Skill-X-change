import { forwardRef } from 'react'
import { cn } from '../../utils/helpers'

const Select = forwardRef(function Select({ label, error, options = [], placeholder, className = '', ...props }, ref) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <select
        ref={ref}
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
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
})

export default Select
