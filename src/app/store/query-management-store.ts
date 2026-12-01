/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
    SPDX-License-Identifier: AGPL-3.0-or-later */

import { create } from "zustand";
import type { QueryJob, SavedQuery } from "@/features/query-management/types";

type QueryManagementStore = {
  queryJobs: QueryJob[];
  savedQueries: SavedQuery[];

  setQueryJobs: (queryJobs: QueryJob[]) => void;
  setSavedQueries: (savedQueries: SavedQuery[]) => void;
  addSavedQuery: (savedQuery: SavedQuery) => void;
  updateSavedQueryName: (id: string, newName: string) => void;
  updateSavedQueryDetail: (updatedQuery: SavedQuery) => void;
  removeSavedQuery: (queryId: string) => void;
};

const useQueryManagementStore = create<QueryManagementStore>((set) => ({
  queryJobs: [],
  savedQueries: [],

  setQueryJobs: (queryJobs) => set({ queryJobs }),

  setSavedQueries: (savedQueries) => set({ savedQueries }),

  addSavedQuery: (savedQuery) =>
    set((state) => ({ savedQueries: [...state.savedQueries, savedQuery] })),

  updateSavedQueryName: (id, newName) =>
    set((state) => ({
      savedQueries: state.savedQueries.map((query) =>
        query.id === id ? { ...query, name: newName } : query,
      ),
    })),

  updateSavedQueryDetail: (updatedQuery) =>
    set((state) => ({
      savedQueries: state.savedQueries.map((q) =>
        q.id === updatedQuery.id ? updatedQuery : q,
      ),
    })),

  removeSavedQuery: (id) =>
    set((state) => ({
      savedQueries: state.savedQueries.filter((c) => c.id !== id),
    })),
}));

export default useQueryManagementStore;
