import { forwardRef, useId, useState } from 'react'
import { Eye, EyeOff, Check, X } from 'lucide-react'
import { cn } from '../../utils/helpers'

export const PASSWORD_RULES = [
  { label: 'Mindestens 8 Zeichen', test: v => v.length >= 8 },
  { label: 'Ein Grossbuchstabe', test: v => /[A-Z]/.test(v) },
  { label: 'Eine Zahl', test: v => /[0-9]/.test(v) },
]

export function passwordMeetsRules(value) {
  return PASSWORD_RULES.every(rule => rule.test(value))
}

// Passwortfeld mit Anzeigen-Schalter; optional mit Live-Checkliste der Passwortregeln
const PasswordInput = forwardRef(function PasswordInput(
  { label = 'Passwort', error, hint, showRules = false, className = '', id, value = '', ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId
  const [visible, setVisible] = useState(false)
  const describedBy = [
    error && `${inputId}-error`,
    showRules && `${inputId}-rules`,
    hint && !error && `${inputId}-hint`,
  ].filter(Boolean).join(' ') || undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="label">{label}</label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn('input pr-11', error && 'border-red-400 focus:ring-red-500 focus:border-red-500', className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-gray-500 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          aria-label={visible ? 'Passwort verbergen' : 'Passwort anzeigen'}
          aria-pressed={visible}
          aria-controls={inputId}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p id={`${inputId}-error`} className="text-sm text-red-600">{error}</p>}
      {hint && !error && <p id={`${inputId}-hint`} className="text-sm text-gray-500">{hint}</p>}
      {showRules && (
        <ul id={`${inputId}-rules`} className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-xs" aria-label="Passwortregeln">
          {PASSWORD_RULES.map(rule => {
            const ok = rule.test(value)
            return (
              <li key={rule.label} className={cn('flex items-center gap-1', ok ? 'text-primary-700' : 'text-gray-500')}>
                {ok ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <X className="h-3.5 w-3.5" aria-hidden="true" />}
                {rule.label}
                <span className="sr-only">{ok ? '(erfüllt)' : '(noch nicht erfüllt)'}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
})

export default PasswordInput
