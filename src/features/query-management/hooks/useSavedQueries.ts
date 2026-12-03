/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import isDuplicateSavedName from "@/app/utils/checkDuplicateSavedName";
import useQueryManagementStore from "@app/store/query-management-store";
import {
  deleteSavedQuery,
  updateSavedQuery,
  renameSavedQuery,
} from "@app/services/query-management-service";
import type { SavedQuery } from "../types";

export type RenameResult =
  | { success: true }
  | {
      success: false;
      error: "NAME_REQUIRED" | "DUPLICATE_NAME";
    };

const useSavedQueries = () => {
  const updateSavedQueryName = useQueryManagementStore(
    (state) => state.updateSavedQueryName,
  );

  const updateSavedQueryDetail = useQueryManagementStore(
    (state) => state.updateSavedQueryDetail,
  );

  const removeSavedQuery = useQueryManagementStore(
    (state) => state.removeSavedQuery,
  );

  const handleRenameSavedQuery = async (
    id: string,
    newName: string,
  ): Promise<RenameResult> => {
    const normalizedName = newName.trim();

    if (!normalizedName) {
      return { success: false, error: "NAME_REQUIRED" };
    }

    if (isDuplicateSavedName(normalizedName, id)) {
      return { success: false, error: "DUPLICATE_NAME" };
    }

    await renameSavedQuery(id, normalizedName);
    updateSavedQueryName(id, normalizedName);
    return { success: true };
  };

  const handleUpdateSavedQuery = async (saveQuery: SavedQuery) => {
    await updateSavedQuery(saveQuery);
    updateSavedQueryDetail(saveQuery);
  };

  const handleDeleteSavedQuery = async (id: string, type: string) => {
    await deleteSavedQuery(id);
    removeSavedQuery(id);
  };

  return {
    handleRenameSavedQuery,
    handleUpdateSavedQuery,
    handleDeleteSavedQuery,
  };
};

export default useSavedQueries;
