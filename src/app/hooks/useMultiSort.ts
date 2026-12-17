/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { useCallback, useMemo, useState } from "react";
import type { SortConfig, SortDirection } from "@/app/types/tableSortTypes";
import type { Attribute } from "@/features/query-management/types";
import { sortTableData } from "@/app/utils/sortTableData";

export const useMultiSort = <T>(data: T[], attributes: Attribute<T>[]) => {
  const [sortConfig, setSortConfig] = useState<SortConfig[]>([]);

  // Handle column header click
  const handleSort = useCallback((columnId: string) => {
    setSortConfig((currentSort) => {
      const existingSort = currentSort.find((sort) => sort.id === columnId);

      // First click: Ascending
      if (!existingSort) {
        return [
          ...currentSort,
          {
            id: columnId,
            direction: "asc",
          },
        ];
      }

      // Second click: Descending
      if (existingSort.direction === "asc") {
        return currentSort.map((sort) =>
          sort.id === columnId ? { ...sort, direction: "desc" } : sort,
        );
      }

      // Third click: Remove sorting
      return currentSort.filter((sort) => sort.id !== columnId);
    });
  }, []);

  // Get sorting direction of a column
  const getSortDirection = useCallback(
    (columnId: string): SortDirection | undefined => {
      return sortConfig.find((sort) => sort.id === columnId)?.direction;
    },
    [sortConfig],
  );

  // Sorted data
  const sortedData = useMemo(
    () => sortTableData(data, attributes, sortConfig),
    [data, attributes, sortConfig],
  );

  return {
    sortedData,
    sortConfig,
    handleSort,
    getSortDirection,
  };
};
