import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react'
import { useState } from 'react'

const variants = {
  error: {
    container: 'bg-red-50 border-red-200 text-red-800',
    icon: <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />,
  },
  success: {
    container: 'bg-green-50 border-green-200 text-green-800',
    icon: <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0" />,
  },
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-800',
    icon: <Info className="h-5 w-5 text-blue-500 flex-shrink-0" />,
  },
}

export default function Alert({ type = 'info', message, dismissible = false }) {
  const [visible, setVisible] = useState(true)
  if (!message || !visible) return null
  const { container, icon } = variants[type] || variants.info

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border text-sm ${container}`} role="alert">
      {icon}
      <p className="flex-1">{message}</p>
      {dismissible && (
        <button
          onClick={() => setVisible(false)}
          className="flex-shrink-0 ml-auto opacity-70 hover:opacity-100"
          aria-label="Schliessen"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
