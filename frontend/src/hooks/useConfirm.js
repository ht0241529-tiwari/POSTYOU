import { useState, useCallback } from "react"

export const useConfirm = () => {
  const [state, setState] = useState({ open: false, title: "", message: "", resolve: null })

  const confirm = useCallback((title, message) => {
    return new Promise((resolve) => {
      setState({ open: true, title, message, resolve })
    })
  }, [])

  const handleConfirm = () => {
    state.resolve?.(true)
    setState((s) => ({ ...s, open: false }))
  }

  const handleCancel = () => {
    state.resolve?.(false)
    setState((s) => ({ ...s, open: false }))
  }

  return { confirmState: state, confirm, handleConfirm, handleCancel }
}