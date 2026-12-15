import Dialog from "../../components/Dialog.jsx";
import { Button, FormError } from "../../components/ui.jsx";

export default function ConfirmDialog({ open, title, text, confirmLabel = "Delete", onConfirm, onClose, loading, error }) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="space-y-4 p-5">
        <p>{text}</p>
        <FormError>{error}</FormError>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </Dialog>
  );
}
