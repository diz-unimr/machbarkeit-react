/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { TableCell } from "./QueryTable";
import type { SortDirection } from "@/app/types/tableSortTypes";

type SortableTableHeaderProps = {
  children: ReactNode;
  columnId: string;
  direction?: SortDirection;
  onSort: (columnId: string) => void;
  className?: string;
};

export const SortableTableHeader = ({
  children,
  columnId,
  direction,
  onSort,
  className = "",
}: SortableTableHeaderProps) => {
  const renderSortIcon = () => {
    if (direction === "asc") {
      return <ArrowUp size={15} />;
    }

    if (direction === "desc") {
      return <ArrowDown size={15} />;
    }

    return (
      <ArrowUpDown
        size={15}
        className="text-gray-400"
      />
    );
  };

  return (
    <TableCell className={className}>
      <button
        type="button"
        onClick={() => onSort(columnId)}
        className="flex w-full items-center justify-center gap-2"
      >
        <span>{children}</span>
        {renderSortIcon()}
      </button>
    </TableCell>
  );
};
