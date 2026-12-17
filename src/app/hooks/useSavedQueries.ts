/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import findDuplicateSavedQueryId from "@/app/utils/checkDuplicateSavedName";
import useQueryManagementStore from "@app/store/query-management-store";
import {
  deleteSavedQuery as deleteSavedQueryService,
  updateSavedQuery as updateSavedQueryService,
  createSavedQuery as createSavedQueryService,
} from "@app/services/query-management-service";
import type { FeasibilityQueryData } from "@/features/feasibility/feasibility-builder/types";
import { toastError, toastSuccess } from "../utils/toastNotification";
import { toastMessages } from "../constants/toastMessages";

export type RenameResult =
  | { success: true }
  | {
      success: false;
      error: "NAME_REQUIRED" | "DUPLICATE_NAME" | "UPDATE_FAILED";
    };

export type SaveResult =
  | { success: true; action: "created" | "overwritten" }
  | {
      success: false;
      error: "NAME_REQUIRED" | "CANCELLED" | "SAVE_FAILED";
    };

const useSavedQueries = () => {
  const savedQueries = useQueryManagementStore((state) => state.savedQueries);

  const addSavedQuery = useQueryManagementStore((state) => state.addSavedQuery);

  const updateSavedQuery = useQueryManagementStore(
    (state) => state.updateSavedQuery,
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

    const normalizedQueryData: FeasibilityQueryData = {
      ...queryData,
      display: normalizedName,
    };

    const duplicateId = findDuplicateSavedQueryId(normalizedName);

    // Confirm before overwriting
    if (duplicateId) {
      const shouldOverwrite = await confirmOverwrite(normalizedName);

      if (!shouldOverwrite) {
        return { success: false, error: "CANCELLED" };
      }
    }

    // If a duplicate exists, ask for confirmation to overwrite
    try {
      if (duplicateId) {
        // Overwrite existing saved query
        await updateSavedQueryService(duplicateId, normalizedQueryData);
        updateSavedQuery(duplicateId, normalizedQueryData);
      } else {
        // create new saved query
        const newQuery = await createSavedQueryService(normalizedQueryData);
        addSavedQuery(newQuery);
      }

      toastSuccess(
        toastMessages.success.saveQueryTitle,
        toastMessages.success.saveQueryDescription(normalizedName),
      );

      return { success: true, action: duplicateId ? "overwritten" : "created" };
    } catch (error) {
      console.error("Failed to save query:", error);

      toastError(
        toastMessages.error.saveQueryTitle,
        toastMessages.error.saveQueryDescription,
      );

      return { success: false, error: "SAVE_FAILED" };
    }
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

    const savedQuery = savedQueries.find((query) => query.id === id);

    if (!savedQuery) {
      console.error(`SavedQuery with id "${id}" not found in store.`);

      toastError(
        toastMessages.error.renameSavedQueryTitle,
        toastMessages.error.renameSavedQueryDescription,
      );

      return { success: false, error: "UPDATE_FAILED" };
    }

    const updatedData = {
      ...savedQuery.query,
      display: normalizedName,
    };

    try {
      await updateSavedQueryService(id, updatedData);
      updateSavedQuery(id, updatedData);

      return { success: true };
    } catch {
      toastError(
        toastMessages.error.renameSavedQueryTitle,
        toastMessages.error.renameSavedQueryDescription,
      );
      return { success: false, error: "UPDATE_FAILED" };
    }
  };

  // Delete an existing saved query
  const deleteSavedQuery = async (id: string, name: string) => {
    try {
      await deleteSavedQueryService(id);
      removeSavedQuery(id);

      toastSuccess(
        toastMessages.success.deleteQueryTitle,
        toastMessages.success.deleteQueryDescription(name),
      );
    } catch (error) {
      console.log("delete error: ", error);

      toastError(
        toastMessages.error.deleteQueryTitle,
        toastMessages.error.deleteQueryDescription,
      );
    }
  };

  return {
    saveQuery,
    renameSavedQuery,
    deleteSavedQuery,
  };
};

export default useSavedQueries;
