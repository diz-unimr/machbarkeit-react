/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
    SPDX-License-Identifier: AGPL-3.0-or-later */

import { create } from "zustand";
import type { QueryJob, SavedQuery } from "@/features/query-management/types";
import type { FeasibilityQueryData } from "@/features/feasibility/feasibility-builder/types";

type QueryManagementStore = {
  queryJobs: QueryJob[];
  savedQueries: SavedQuery[];

  setQueryJobs: (queryJobs: QueryJob[]) => void;
  setSavedQueries: (savedQueries: SavedQuery[]) => void;
  addSavedQuery: (savedquery: SavedQuery) => void;
  updateSavedQuery: (id: string, queryData: FeasibilityQueryData) => void;
  removeSavedQuery: (queryId: string) => void;
};

const useQueryManagementStore = create<QueryManagementStore>((set) => ({
  queryJobs: [],
  savedQueries: [],

  setQueryJobs: (queryJobs) => set({ queryJobs }),

  setSavedQueries: (savedQueries) => set({ savedQueries }),

  addSavedQuery: (queryData) =>
    set((state) => {
      return { savedQueries: [...state.savedQueries, queryData] };
    }),

  updateSavedQuery: (id, queryData) =>
    set((state) => ({
      savedQueries: state.savedQueries.map((q) =>
        q.id === id
          ? {
              ...q,
              query: queryData,
            }
          : q,
      ),
    })),

  removeSavedQuery: (id) =>
    set((state) => ({
      savedQueries: state.savedQueries.filter((c) => c.id !== id),
    })),
}));

export default useQueryManagementStore;
