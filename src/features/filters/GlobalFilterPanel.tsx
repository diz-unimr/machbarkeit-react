/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import { useEffect, useState } from "react";
import TimeRangeOption from "./controls/TimeRangeOption";
import { Button } from "@components/ui/buttons/Button";
import Card from "@/components/ui/Card";
import type { TimeRangeType } from "./controls/types";
import useFilterStore from "@/app/store/filter-store";
import { useSelectedCriteriaStore } from "@/app/store/selected-criteria-store";
import { buttonLabels, warningMessages } from "@/app/constants/uiTexts";
import { formatTimeRangeLabel } from "@/app/utils/formatDateTime";

export type GlobalFilterName = "timeRestriction";
export type GlobalFilterAction =
  | {
      type: "update";
      filterName: GlobalFilterName;
      value: TimeRangeType["timeRestriction"] | null;
      hasLocalFilter: boolean;
    }
  | {
      type: "delete";
      filterName: GlobalFilterName;
    };

type GlobalFilterPanelProps = {
  hasNoTimeRestriction?: boolean;
  onHandleConfirmation: (action: GlobalFilterAction) => void;
};

const GlobalFilterPanel = ({
  hasNoTimeRestriction = false,
  onHandleConfirmation,
}: GlobalFilterPanelProps) => {
  const [isFilterComplete, setIsFilterCompleted] = useState<boolean>(true);
  const [globalFilterTemp, setGlobalFilterTemp] = useState<
    TimeRangeType["timeRestriction"] | null
  >(null);

  const globalFilter = useFilterStore((s) => s.globalFilter);
  const editingFilters = useFilterStore((state) => state.editingFilters);
  const startEditing = useFilterStore((s) => s.startEditing);
  const stopEditing = useFilterStore((s) => s.stopEditing);
  const updateGlobalFilter = useFilterStore((s) => s.updateGlobalFilter);
  const selectedInclusionCriteria = useSelectedCriteriaStore(
    (s) => s.selectedInclusionCriteria,
  );

  const isGlobalFilterEditing =
    editingFilters?.some((filter) => filter.scope === "global") ?? false;

  const cancelFilterChanges = () => {
    updateGlobalFilter("timeRestriction", globalFilter.timeRestriction ?? null);
    stopEditing({
      scope: "global",
      filterName: "timeRestriction",
    });
  };

  const hasLocalTimeRestrictionFilter = (): boolean => {
    const criteria = selectedInclusionCriteria.criteria;
    const hasAnyLocal = criteria.some(
      (c) =>
        c.criterion.timeRestrictionAllowed &&
        c.criterion.isLocalFilter === true,
    );
    return hasAnyLocal;
  };

  const handleGlobalFilterChange = (
    filterName: GlobalFilterName,
    value: TimeRangeType["timeRestriction"] | null,
  ) => {
    if (selectedInclusionCriteria.criteria.length === 0) {
      updateGlobalFilter(filterName, value);
      stopEditing({
        scope: "global",
        filterName: "timeRestriction",
      });
      return;
    }

    const hasLocalFilter = hasLocalTimeRestrictionFilter();

    onHandleConfirmation({
      type: "update",
      filterName,
      value,
      hasLocalFilter,
    });
  };

  useEffect(() => {
    if (hasNoTimeRestriction && isGlobalFilterEditing)
      stopEditing({
        scope: "global",
        filterName: "timeRestriction",
      });
  }, [hasNoTimeRestriction, isGlobalFilterEditing, stopEditing]);

  return (
    <Card
      className={`py-3 ${hasNoTimeRestriction ? "pointer-events-none select-none bg-gray-50 opacity-50" : ""}`}
    >
      <div className="flex flex-col">
        <div className="flex gap-3">
          <p className="mr-2 text-end font-medium whitespace-nowrap">
            Globaler Zeitraum :
          </p>
          <div className="flex flex-col min-w-0 flex-1">
            {isGlobalFilterEditing ? (
              <TimeRangeOption
                timeRestrictionData={globalFilter.timeRestriction} //data from file just on first time
                onValidityChange={(isValid) => {
                  setIsFilterCompleted(isValid);
                }}
                onCompleteChange={(timeRange) =>
                  setGlobalFilterTemp({
                    ...timeRange,
                  })
                }
              />
            ) : (
              <div className="pl-1">
                {formatTimeRangeLabel(globalFilter.timeRestriction ?? null) ||
                  "Kein Filter"}
              </div>
            )}

            <div className="flex gap-10 pl-0.5">
              {(isGlobalFilterEditing || globalFilter.timeRestriction) && (
                <Button
                  id={"clear-filter-btn"}
                  label={buttonLabels.delete}
                  type="tertiary"
                  onClick={() => {
                    onHandleConfirmation({
                      type: "delete",
                      filterName: "timeRestriction",
                    });
                  }}
                />
              )}

              {isGlobalFilterEditing ? (
                <div className="flex gap-2">
                  <Button
                    id={"global-btn"}
                    label={buttonLabels.cancel}
                    type="tertiary"
                    onClick={cancelFilterChanges}
                  />
                  <Button
                    id={"global-btn"}
                    label={buttonLabels.confirm}
                    type="tertiary"
                    isActive={isFilterComplete}
                    onClick={() => {
                      handleGlobalFilterChange(
                        "timeRestriction",
                        globalFilterTemp,
                      );
                    }}
                  />
                </div>
              ) : (
                <Button
                  id={"global-btn"}
                  label={
                    globalFilter.timeRestriction
                      ? buttonLabels.edit
                      : buttonLabels.setFilter
                  }
                  type="tertiary"
                  onClick={() => {
                    startEditing({
                      scope: "global",
                      filterName: "timeRestriction",
                    });
                  }}
                />
              )}
            </div>
          </div>
        </div>
        {hasNoTimeRestriction && (
          <span className="pt-2 text-xs text-red-600">
            {warningMessages.noTimeReference}
          </span>
        )}
      </div>
    </Card>
  );
};

export default GlobalFilterPanel;
