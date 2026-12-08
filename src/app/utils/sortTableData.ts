/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import type { SortConfig } from "@/app/types/tableSortTypes";
import type { Attribute } from "@/features/query-management/types";

const compareValues = (
  valueA: string | number | null,
  valueB: string | number | null,
): number => {
  if (valueA == null && valueB == null) return 0;
  if (valueA == null) return 1;
  if (valueB == null) return -1;

  if (typeof valueA === "number" && typeof valueB === "number") {
    return valueA - valueB;
  }

  /* if (typeof valueA === "boolean" && typeof valueB === "boolean") {
    return Number(valueA) - Number(valueB);
  }

  if (valueA instanceof Date && valueB instanceof Date) {
    return valueA.getTime() - valueB.getTime();
  } */

  return String(valueA).localeCompare(String(valueB), "de", {
    sensitivity: "base",
    numeric: true,
  });
};

export const sortTableData = <T>(
  data: T[],
  attributes: Attribute<T>[],
  sortConfig: SortConfig[],
): T[] => {
  if (sortConfig.length === 0) {
    return data;
  }

  return [...data].sort((itemA, itemB) => {
    for (const sort of sortConfig) {
      const attribute = attributes.find((item) => item.sortId === sort.id);

      if (!attribute?.sortAccessor) continue;

      const valueA = attribute.sortAccessor(itemA);
      const valueB = attribute.sortAccessor(itemB);

      const result = compareValues(valueA, valueB);

      // Null and undefined always stay at the end
      if (valueA == null || valueB == null) {
        if (result !== 0) return result;
        continue;
      }

      if (result !== 0) {
        return sort.direction === "asc" ? result : -result;
      }
    }

    return 0;
  });
};
