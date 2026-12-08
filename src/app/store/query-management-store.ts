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
  addSavedQuery: (id: string, queryData: FeasibilityQueryData) => void;
  updateSavedQueryName: (id: string, newName: string) => void;
  updateSavedQueryDetail: (id: string, queryData: FeasibilityQueryData) => void;
  removeSavedQuery: (queryId: string) => void;
};

const useQueryManagementStore = create<QueryManagementStore>((set) => ({
  queryJobs: [],
  savedQueries: [],

  setQueryJobs: (queryJobs) => set({ queryJobs }),

  setSavedQueries: (savedQueries) => set({ savedQueries }),

  addSavedQuery: (id, queryData) =>
    set((state) => {
      const newSavedQuery: SavedQuery = {
        id,
        query: queryData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return { savedQueries: [...state.savedQueries, newSavedQuery] };
    }),

  updateSavedQueryName: (id, newName) =>
    set((state) => ({
      savedQueries: state.savedQueries.map((query) =>
        query.id === id
          ? {
              ...query,
              query: {
                ...query.query,
                display: newName,
              },
              updatedAt: new Date().toISOString(), // updatedAt wird vom DB/System gespeichert, in Store/Frontend kann gelöscht werden
            }
          : query,
      ),
    })),

  updateSavedQueryDetail: (id, queryData) =>
    set((state) => ({
      savedQueries: state.savedQueries.map((q) =>
        q.id === id
          ? {
              ...q,
              query: queryData,
              updatedAt: new Date().toISOString(),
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
