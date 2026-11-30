import Button from "./ui/Button.jsx"

const ConfirmModal = ({ open, title, message, onConfirm, onCancel, danger = true }) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-150" onClick={onCancel}>
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm mx-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">{message}</p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} size="sm" onClick={onConfirm}>
            {danger ? "Delete" : "Confirm"}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal