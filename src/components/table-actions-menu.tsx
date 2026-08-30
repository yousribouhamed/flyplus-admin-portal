"use client";

import Link from "next/link";
import { MoreVertical } from "@/icons";
import {
  Menu,
  MenuItem,
  MenuLinkItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";

interface TableActionsMenuProps {
  label?: string;
  /** When set, the "View" item navigates to this route. */
  viewHref?: string;
  hideView?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TableActionsMenu({ label = "row", viewHref, hideView = false, onEdit, onDelete }: TableActionsMenuProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={`Actions for ${label}`}
        className="grid size-8 place-items-center rounded-md text-[#1f232c] transition duration-100 ease-linear hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#207ce1]"
      >
        <MoreVertical width={18} height={18} />
      </MenuTrigger>
      <MenuPopup align="end" sideOffset={6} className="w-36">
        {!hideView && (viewHref ? (
          <MenuLinkItem render={<Link href={viewHref} />}>View</MenuLinkItem>
        ) : (
          <MenuItem>View</MenuItem>
        ))}
        {onEdit && <MenuItem onClick={onEdit}>Edit</MenuItem>}
        {!hideView && <MenuSeparator />}
        <MenuItem variant="destructive" onClick={onDelete}>Delete</MenuItem>
      </MenuPopup>
    </Menu>
  );
}
