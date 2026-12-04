/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import findDuplicateSavedQueryId from "@/app/utils/checkDuplicateSavedName";
import useQueryManagementStore from "@app/store/query-management-store";
import {
  deleteSavedQuery as deleteSavedQueryService,
  updateSavedQuery as updateSavedQueryService,
  renameSavedQuery as renameSavedQueryService,
  createSavedQuery as createSavedQueryService,
} from "@app/services/query-management-service";
import type { FeasibilityQueryData } from "@/features/feasibility/feasibility-builder/types";
import generateId from "../utils/generateUID";

export type RenameResult =
  | { success: true }
  | {
      success: false;
      error: "NAME_REQUIRED" | "DUPLICATE_NAME";
    };

export type SaveResult =
  | { success: true; action: "created" | "overwritten" }
  | {
      success: false;
      error: "NAME_REQUIRED" | "CANCELLED";
    };

const useSavedQueries = () => {
  const addSavedQuery = useQueryManagementStore((state) => state.addSavedQuery);

  const updateSavedQueryName = useQueryManagementStore(
    (state) => state.updateSavedQueryName,
  );

  const updateSavedQueryDetail = useQueryManagementStore(
    (state) => state.updateSavedQueryDetail,
  );

  const removeSavedQuery = useQueryManagementStore(
    (state) => state.removeSavedQuery,
  );

  // Create new saved query or overwrite existing one
  const saveQuery = async (
    name: string,
    queryData: FeasibilityQueryData,
    confirmOverwrite: (queryName: string) => Promise<boolean>,
  ): Promise<SaveResult> => {
    const normalizedName = name.trim();

    if (!normalizedName) {
      return { success: false, error: "NAME_REQUIRED" };
    }

    const normalizedQueryData = {
      ...queryData,
      display: normalizedName,
    };

    const duplicateId = findDuplicateSavedQueryId(normalizedName);

    // If a duplicate exists, ask for confirmation to overwrite
    if (duplicateId) {
      const shouldOverwrite = await confirmOverwrite(normalizedName);

      if (!shouldOverwrite) {
        return { success: false, error: "CANCELLED" };
      }
      // Overwrite existing saved query
      updateSavedQueryDetail(duplicateId, normalizedQueryData);
      await updateSavedQueryService(duplicateId, normalizedQueryData);

      return { success: true, action: "overwritten" };
    }

    // create new saved query
    const id = generateId();
    addSavedQuery(id, normalizedQueryData);
    await createSavedQueryService(id, normalizedQueryData);

    return { success: true, action: "created" };
  };

  // Rename an existing saved query
  const renameSavedQuery = async (
    id: string,
    newName: string,
  ): Promise<RenameResult> => {
    const normalizedName = newName.trim();

    if (!normalizedName) {
      return { success: false, error: "NAME_REQUIRED" };
    }

    if (findDuplicateSavedQueryId(normalizedName, id)) {
      return { success: false, error: "DUPLICATE_NAME" };
    }

    updateSavedQueryName(id, normalizedName);
    //await renameSavedQueryService(id, normalizedName);

    return { success: true };
  };

  // Delete an existing saved query
  const deleteSavedQuery = async (id: string) => {
    removeSavedQuery(id);
    await deleteSavedQueryService(id);
  };

  return {
    saveQuery,
    renameSavedQuery,
    deleteSavedQuery,
  };
};

export default useSavedQueries;
