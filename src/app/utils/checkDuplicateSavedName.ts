/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
    SPDX-License-Identifier: AGPL-3.0-or-later */

import useQueryManagementStore from "../store/query-management-store";

const isDuplicateSavedName = (newName: string, excludeId?: string) => {
  const savedQueries = useQueryManagementStore.getState().savedQueries;

  const normalizedName = newName.trim().toLowerCase();
  if (!normalizedName) return false;

  return savedQueries.some(
    (savedQuery) =>
      savedQuery.id !== excludeId &&
      savedQuery.query.display.trim().toLowerCase() === normalizedName,
  );
};

export default isDuplicateSavedName;
