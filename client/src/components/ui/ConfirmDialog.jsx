import Dialog from './Dialog'
import Button from './Button'

// Ersetzt window.confirm: eigener, zugänglicher Bestätigungsdialog im Design der Plattform
export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Bestätigen', cancelLabel = 'Abbrechen',
  tone = 'danger', loading = false, onConfirm, onCancel,
}) {
  return (
    <Dialog open={open} onClose={onCancel} title={title} size="sm" closeDisabled={loading}>
      <p className="text-gray-600 leading-relaxed">{message}</p>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
        <button type="button" onClick={onCancel} disabled={loading} className="btn-secondary" data-autofocus>
          {cancelLabel}
        </button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
