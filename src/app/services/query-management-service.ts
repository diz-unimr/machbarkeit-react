/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import axios from "axios";
import type { QueryJob, SavedQuery } from "@/features/query-management/types";
import type { FeasibilityQueryData } from "@/features/feasibility/feasibility-builder/types";
import { convertKeysToCamelCase } from "../utils/convertKeysToCamelCase";

export const getQueryJobs = async (): Promise<QueryJob[]> => {
  const response = await axios.get(
    import.meta.env.VITE_BACKEND_API_BASE + "/feasibility/request",
    {
      withCredentials: true,
    },
  );

  return response.data;
};

export const getSavedQueries = async (): Promise<SavedQuery[]> => {
  const response = await axios.get(
    import.meta.env.VITE_BACKEND_API_BASE + "/feasibility/template",
    {
      withCredentials: true,
    },
  );

  return convertKeysToCamelCase(response.data) as SavedQuery[];
};

// create
export const createSavedQuery = async (
  queryData: FeasibilityQueryData,
): Promise<SavedQuery> => {
  const response = await axios.post(
    import.meta.env.VITE_BACKEND_API_BASE + "/feasibility/template",
    queryData,
    {
      withCredentials: true,
    },
  );

  return convertKeysToCamelCase(response.data) as SavedQuery;
};

// update
export const updateSavedQuery = async (
  id: string,
  updatedQuery: FeasibilityQueryData,
): Promise<void> => {
  await axios.put(
    `${import.meta.env.VITE_BACKEND_API_BASE}/feasibility/template/${id}`,
    updatedQuery,
    {
      withCredentials: true,
    },
  );
};

// delete
export const deleteSavedQuery = async (id: string): Promise<void> => {
  await axios.delete(
    `${import.meta.env.VITE_BACKEND_API_BASE}/feasibility/template/${id}`,
    {
      withCredentials: true,
    },
  );
};
