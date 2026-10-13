import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react'
import { useState } from 'react'

const variants = {
  error: {
    container: 'bg-red-50 border-red-200 text-red-800',
    icon: <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />,
  },
  success: {
    container: 'bg-primary-50 border-primary-200 text-primary-800',
    icon: <CheckCircle className="h-5 w-5 text-primary-600 flex-shrink-0" />,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />,
  },
  info: {
    container: 'bg-cream border-primary-100 text-gray-700',
    icon: <Info className="h-5 w-5 text-primary-600 flex-shrink-0" />,
  },
}

export default function Alert({ type = 'info', message, dismissible = false }) {
  const [visible, setVisible] = useState(true)
  if (!message || !visible) return null
  const { container, icon } = variants[type] || variants.info

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border text-sm ${container}`} role={type === 'error' ? 'alert' : 'status'}>
      {icon}
      <p className="flex-1">{message}</p>
      {dismissible && (
        <button
          onClick={() => setVisible(false)}
          className="flex-shrink-0 ml-auto rounded-full p-0.5 opacity-70 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          aria-label="Schliessen"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
