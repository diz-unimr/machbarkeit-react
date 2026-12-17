/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
    SPDX-License-Identifier: AGPL-3.0-or-later */

import { create } from "zustand";
import type {
  CriterionNode,
  DropZone,
  LogicOperator,
  SelectedCriteria,
} from "@/features/feasibility/feasibility-builder/types";
import type { Active, Over } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import type {
  ConceptType,
  QuantityType,
  TimeRangeType,
} from "@/features/filters/controls/types";
import type { AttributeFilterConcept, Coding } from "../types/ontologyTypes";
import useFilterStore from "./filter-store";

export type SelectedValueFilterProps =
  | {
      uid: string;
      filterType: "concept";
      selectedFilter: ConceptType["valueFilter"] | null;
      isLocalFilter?: boolean;
    }
  | {
      uid: string;
      filterType: "quantity";
      selectedFilter: QuantityType["valueFilter"] | null;
      isLocalFilter?: boolean;
    }
  | {
      uid: string;
      filterType: "timeRange";
      selectedFilter: TimeRangeType["timeRestriction"] | null;
      isLocalFilter?: boolean;
    };

export type SelectedAttributeFilterProps = {
  uid: string;
  attributeCode: Coding;
  selectedFilter: ConceptType["valueFilter"] | null;
};

type SelectedCriteriaStore = {
  selectedInclusionCriteria: SelectedCriteria;
  selectedExclusionCriteria: SelectedCriteria;
  addNewCriterion: (newCriterion: CriterionNode, zone: DropZone) => void;
  removeCriterion: (idex: number, uid: string, zone: DropZone) => void;
  updateValueFilter: (selectedFilterInfo: SelectedValueFilterProps) => void;
  updateAttributeFilter: (
    selectedFilterInfo: SelectedAttributeFilterProps,
  ) => void;
  applyGlobalTimeRange: (includeLocal: boolean) => void;
  toggleLogic: (logicIndex: number) => void;
  reOrderCriteria: (active: Active, over: Over, zone: DropZone) => void;
  setSelectedCriteria: (selectedCriteria: SelectedCriteria) => void;
  clearSelectedCriteria: () => void;
};

const stopEditingForCriterion = (item: CriterionNode, zone: DropZone) => {
  const stopEditing = useFilterStore.getState().stopEditing;
  const criterion = item.criterion;
  const criterionUid = item.uid;

  criterion.attributeDefinitions?.forEach((filter) => {
    stopEditing({
      scope: zone,
      criterionUid,
      filterName: filter.type,
    });
  });

  if (criterion.valueDefinition) {
    stopEditing({
      scope: zone,
      criterionUid,
      filterName: criterion.valueDefinition.type,
    });
  }

  if (criterion.timeRestrictionAllowed) {
    stopEditing({
      scope: zone,
      criterionUid,
      filterName: "timeRestriction",
    });
  }
};

export const useSelectedCriteriaStore = create<SelectedCriteriaStore>(
  (set) => ({
    selectedInclusionCriteria: {
      name: "",
      criteriaType: "inclusionCriteria",
      criteria: [],
      logics: [],
    },
    selectedExclusionCriteria: {
      name: "",
      criteriaType: "exclusionCriteria",
      criteria: [],
      logics: [],
    },
    addNewCriterion: (newCriterion, zone) => {
      set((state) => {
        const { globalFilter } = useFilterStore.getState();
        const nextCriteria = [
          ...state.selectedInclusionCriteria.criteria,
          {
            ...newCriterion,
            criterion: {
              ...newCriterion.criterion,
              timeRestriction:
                newCriterion.criterion.timeRestrictionAllowed &&
                globalFilter.timeRestriction
                  ? globalFilter.timeRestriction
                  : undefined,
            },
          },
        ];

        const nextLogics =
          nextCriteria.length > 1
            ? [
                ...state.selectedInclusionCriteria.logics,
                "AND" as LogicOperator,
              ]
            : [];

        if (zone === "inclusionCriteria") {
          return {
            selectedInclusionCriteria: {
              ...state.selectedInclusionCriteria,
              criteria: nextCriteria,
              logics: nextLogics,
            },
          };
        }

        if (zone === "exclusionCriteria") {
          return {
            selectedExclusionCriteria: {
              ...state.selectedExclusionCriteria,
              criteria: nextCriteria,
              logics: nextLogics,
            },
          };
        }

        return state;
      });
    },

    removeCriterion: (index, uid, zone) => {
      const state = useSelectedCriteriaStore.getState();
      const currentCriteria =
        zone === "inclusionCriteria"
          ? state.selectedInclusionCriteria
          : state.selectedExclusionCriteria;

      const currentItem = currentCriteria.criteria.find((c) => c.uid === uid);

      if (currentItem) stopEditingForCriterion(currentItem, zone);

      set((state) => {
        const nextCriteria = currentCriteria.criteria.filter(
          (c) => c.uid !== uid,
        );
        const nextLogics = currentCriteria.logics.filter((_, i) => {
          if (index === currentCriteria.criteria.length - 1)
            return i; // if (index === currentCriteria.criteria.length - 1) return true;
          else if (currentCriteria.logics[index - 1] === "OR")
            return i != index - 1;
          else return i != index;
        });

        if (zone === "inclusionCriteria") {
          return {
            selectedInclusionCriteria: {
              ...state.selectedInclusionCriteria,
              criteria: nextCriteria,
              logics: nextLogics,
            },
          };
        }

        if (zone === "exclusionCriteria") {
          return {
            selectedExclusionCriteria: {
              ...state.selectedExclusionCriteria,
              criteria: nextCriteria,
              logics: nextLogics,
            },
          };
        }

        return state;
      });
    },
    // update local filter
    updateValueFilter: (selectedValueFilter) => {
      set((state) => {
        const selectedCriteria = state.selectedInclusionCriteria;
        switch (selectedValueFilter?.filterType) {
          case "concept":
          case "quantity":
            return {
              selectedInclusionCriteria: {
                ...selectedCriteria,
                criteria: selectedCriteria.criteria.map((c) =>
                  c.uid === selectedValueFilter.uid
                    ? {
                        ...c,
                        criterion: {
                          ...c.criterion,
                          valueFilter:
                            selectedValueFilter.selectedFilter ?? undefined,
                        },
                      }
                    : c,
                ),
              },
            };
          case "timeRange": {
            const updatedCriteria: SelectedCriteria = {
              ...selectedCriteria,
              criteria: selectedCriteria.criteria.map((c) =>
                c.uid === selectedValueFilter.uid
                  ? {
                      ...c,
                      criterion: {
                        ...c.criterion,
                        timeRestriction:
                          selectedValueFilter.selectedFilter?.beforeDate ||
                          selectedValueFilter.selectedFilter?.afterDate
                            ? selectedValueFilter.selectedFilter
                            : undefined,
                        isLocalFilter:
                          selectedValueFilter.isLocalFilter ?? false,
                      },
                    }
                  : c,
              ),
            };

            return {
              selectedInclusionCriteria: updatedCriteria,
            };
          }
          default:
            return {
              selectedInclusionCriteria: { ...selectedCriteria },
            };
        }
      });
    },

    updateAttributeFilter: (selectedAttributeFilter) => {
      set((state) => {
        const selectedCriteria = state.selectedInclusionCriteria;

        return {
          selectedInclusionCriteria: {
            ...selectedCriteria,
            criteria: selectedCriteria.criteria.map((c) => {
              if (c.uid !== selectedAttributeFilter.uid) return c;

              const currentFilters = c.criterion.attributeFilters ?? [];
              const selectedFilter = selectedAttributeFilter.selectedFilter;

              // Case 1: selectedFilter = null → delete object
              if (selectedFilter === null) {
                const nextFilters = currentFilters.filter(
                  (attr) =>
                    attr.attributeCode.code !==
                    selectedAttributeFilter.attributeCode.code,
                );

                return {
                  ...c,
                  criterion: {
                    ...c.criterion,
                    attributeFilters:
                      nextFilters.length > 0 ? nextFilters : undefined,
                  },
                };
              }

              // Case 2: update or add
              const existing = currentFilters.find(
                (attr) =>
                  attr.attributeCode.code ===
                  selectedAttributeFilter.attributeCode.code,
              );

              const nextFilters = existing
                ? currentFilters.map(
                    (
                      attr, // update filter
                    ) =>
                      attr.attributeCode.code ===
                      selectedAttributeFilter.attributeCode.code
                        ? ({
                            ...attr,
                            selectedConcepts: selectedFilter.selectedConcepts,
                          } as AttributeFilterConcept)
                        : attr,
                  )
                : [
                    // add new filter
                    ...currentFilters,
                    {
                      type: "concept",
                      attributeCode: selectedAttributeFilter.attributeCode,
                      selectedConcepts: selectedFilter.selectedConcepts,
                    } as AttributeFilterConcept,
                  ];

              return {
                ...c,
                criterion: {
                  ...c.criterion,
                  attributeFilters: nextFilters,
                },
              };
            }),
          },
        };
      });
    },

    applyGlobalTimeRange: (includeLocal) => {
      set((state) => {
        const { globalFilter } = useFilterStore.getState();
        const { stopEditing } = useFilterStore.getState();
        const current = state.selectedInclusionCriteria;

        return {
          selectedInclusionCriteria: {
            ...current,
            criteria: current.criteria.map((c) => {
              // stop editing the current time restriction
              stopEditing({
                scope: "inclusionCriteria",
                criterionUid: c.uid,
                filterName: "timeRestriction",
              });

              // skips timeRestriction not allowed and skips local
              const isLocal = c.criterion.isLocalFilter === true;
              if (
                !c.criterion.timeRestrictionAllowed ||
                (!includeLocal && isLocal)
              )
                return c;

              return {
                ...c,
                isEditing: false,
                criterion: {
                  ...c.criterion,
                  timeRestriction: globalFilter.timeRestriction
                    ? globalFilter.timeRestriction
                    : undefined,
                  isLocalFilter: false,
                },
              };
            }),
          },
        };
      });
    },

    toggleLogic: (logicIndex: number) => {
      set((state) => {
        const nextLogics = state.selectedInclusionCriteria.logics.map(
          (logic, i) =>
            i === logicIndex ? (logic === "OR" ? "AND" : "OR") : logic,
        );
        return {
          selectedInclusionCriteria: {
            ...state.selectedInclusionCriteria,
            logics: nextLogics,
          },
        };
      });
    },

    reOrderCriteria: (active, over /* zone */) => {
      set((state) => {
        const currentCriteria = state.selectedInclusionCriteria;
        const oldIndex = currentCriteria.criteria.findIndex(
          (c) => c.uid === active.id,
        );
        const newIndex = currentCriteria.criteria.findIndex(
          (c) => c.uid === over.id,
        );
        const movedCriteria = arrayMove(
          currentCriteria.criteria,
          oldIndex,
          newIndex,
        );
        const nextCriteria = { ...currentCriteria, criteria: movedCriteria };

        return {
          selectedInclusionCriteria: nextCriteria,
        };
      });
    },

    setSelectedCriteria: (selectedCriteria) => {
      if (selectedCriteria.criteriaType === "inclusionCriteria") {
        set({ selectedInclusionCriteria: selectedCriteria });
      } else if (selectedCriteria.criteriaType === "exclusionCriteria") {
        set({ selectedExclusionCriteria: selectedCriteria });
      }
    },

    clearSelectedCriteria: () => {
      set({
        selectedInclusionCriteria: {
          name: "",
          criteriaType: "inclusionCriteria",
          criteria: [],
          logics: [],
        },
        selectedExclusionCriteria: {
          name: "",
          criteriaType: "exclusionCriteria",
          criteria: [],
          logics: [],
        },
      });
    },
  }),
);
