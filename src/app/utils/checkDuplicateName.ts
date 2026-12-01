/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
    SPDX-License-Identifier: AGPL-3.0-or-later */

import type { SavedQuery } from "@/features/query-management/types";

const isDuplicateName = (
  id: string,
  newName: string,
  savedQueries: SavedQuery[],
) => {
  const normalizedName = newName.trim().toLowerCase();
  if (!normalizedName) {
    return false;
  }

  return savedQueries.some(
    (query) =>
      query.id !== id && query.name.trim().toLowerCase() === normalizedName,
  );
};

export default isDuplicateName;
