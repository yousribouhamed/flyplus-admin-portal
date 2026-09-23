"use client";

import { Button } from "@/components/base/button";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { setFlash } from "@/lib/flash";

/**
 * Edit + Delete, side by side, on a record's **view** page.
 *
 * Both actions are visible rather than hidden behind the table's row menu:
 * once you've opened a record, acting on it shouldn't mean going back to the
 * list. Delete keeps its confirmation modal.
 */
export function DetailPageActions({
  onEdit,
  editLabel = "Edit",
  deleteTitle,
  deleteLabel,
  onDeleted,
  deleteButtonLabel = "Delete",
  children,
}: {
  onEdit: () => void;
  editLabel?: string;
  /** Entity name for the confirmation heading — "Airport", "Agent". */
  deleteTitle: string;
  /** The specific record being deleted — shown in bold in the confirmation. */
  deleteLabel: string;
  onDeleted: () => void;
  deleteButtonLabel?: string;
  /** Extra actions that belong left of Edit (e.g. "Add Agent"). */
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}
      {/* Secondary, matching the file's Cancel/Edit buttons — white with a grey
          border and dark text. Delete is the only coloured button in the pair. */}
      <Button color="secondary" onClick={onEdit}>
        {editLabel}
      </Button>
      <EditDeleteAction
        title={deleteTitle}
        label={deleteLabel}
        buttonLabel={deleteButtonLabel}
        onDeleted={() => {
          // The caller routes back to the listing; the confirmation rides along.
          setFlash(`${deleteLabel} deleted successfully`);
          onDeleted();
        }}
      />
    </div>
  );
}
