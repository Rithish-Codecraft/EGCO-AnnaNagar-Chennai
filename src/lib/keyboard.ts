/**
 * Returns true when a keyboard event originates from an editable form field
 * so global shortcuts (Delete, Backspace, Enter, Arrows, Ctrl+Z, etc.) never
 * hijack typing in inputs, textareas, selects, or contenteditable elements.
 */
export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target.closest('input, textarea, select, [contenteditable="true"]') !== null;
}
