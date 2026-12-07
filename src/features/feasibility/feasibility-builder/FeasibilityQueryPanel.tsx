/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { useMemo, useState } from "react";
import warningIcon from "@assets/warning-icon.svg";
import FeasibilityQueryControl from "../feasibility-query-control/FeasibilityQueryControl";
import FeasibilityCriteriaPanel from "./FeasibilityCriteriaPanel";
import GlobalFilterPanel from "@/features/filters/GlobalFilterPanel";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import Card from "@/components/ui/Card";
import type { GlobalFilterAction } from "@/features/filters/GlobalFilterPanel";
import type { ConfirmationConfig } from "@/components/ui/modals/types";
import type { SelectedCriteria } from "./types";
import { useConfirmation } from "@/app/hooks/useConfirmation";
import { useSelectedCriteriaStore } from "@/app/store/selected-criteria-store";
import useFilterStore from "@/app/store/filter-store";
import {
  warningMessages,
  commonTexts,
  titleTexts,
  confirmationMessages,
} from "@/app/constants/uiTexts";
import createQueryData from "@/app/utils/createQueryData";
import { getIncompleteFilterCount } from "@/app/utils/getIncompleteFilterCount";

const FeasibilityQueryPanel = () => {
  const [inclusionCriteria, setInclusionCriteria] = useState<SelectedCriteria>({
    name: "",
    criteriaType: "inclusionCriteria",
    criteria: [],
    logics: [],
  });

  const selectedInclusionCriteria = useSelectedCriteriaStore(
    (s) => s.selectedInclusionCriteria,
  );
  const applyGlobalTimeRange = useSelectedCriteriaStore(
    (s) => s.applyGlobalTimeRange,
  );
  const editingFilters = useFilterStore((s) => s.editingFilters);
  const updateGlobalFilter = useFilterStore((s) => s.updateGlobalFilter);
  const { confirmationModal, requestConfirmation, handleConfirmationChoice } =
    useConfirmation();

  const incompleteFilterCount = getIncompleteFilterCount({
    scope: "all",
    editingFilters: editingFilters,
    criteria: selectedInclusionCriteria.criteria,
  });
  
  const getConfirmationConfig = (
    action: GlobalFilterAction,
  ): ConfirmationConfig => {
    if (action.type === "delete") {
      return {
        title: titleTexts.deleteGlobalFilter,
        message: confirmationMessages.deleteGlobalFilter,
        options: ["cancel", "delete"],
      };
    }

    if (action.type === "update" && action.hasLocalFilter) {
      return {
        title: titleTexts.applyGlobalFilter,
        message: confirmationMessages.updateOrReplaceFilters,
        options: ["cancel", "replace global", "replace all"],
      };
    }

    return {
      title: titleTexts.applyGlobalFilter,
      message: confirmationMessages.applyGlobalFilterToAll,
      options: ["cancel", "confirm"],
    };
  };

  const handleConfirmation = async (action: GlobalFilterAction) => {
    const confirmationConfig = getConfirmationConfig(action);
    const choice = await requestConfirmation(confirmationConfig);

    if (choice === "cancel") return;

    if (action.type === "delete") {
      if (choice !== "delete") return;
      updateGlobalFilter(action.filterName, null);
      applyGlobalTimeRange(false);
      return;
    }

    if (choice === "confirm" || choice === "replace global") {
      updateGlobalFilter(action.filterName, action.value);
      applyGlobalTimeRange(false);
    }

    if (choice === "replace all") {
      updateGlobalFilter(action.filterName, action.value);
      applyGlobalTimeRange(true);
    }
  };

  const removeCriterion = (uid: string) => {
    setInclusionCriteria((prev) => {
      const index = prev.criteria.findIndex((c) => c.uid === uid);
      return {
        ...prev,
        criteria: prev.criteria.filter((item) => item.uid !== uid),
        logics: prev.logics.filter((_, i) => {
          if (index === prev.criteria.length - 1) return i;
          else if (prev.logics[index - 1] === "OR") return i != index - 1;
          else return i != index;
        }),
      };
    });
  };

  const hasNoTimeRestriction = useMemo(() => {
    const criteria = selectedInclusionCriteria.criteria;
    return (
      criteria.length > 0 &&
      criteria.every((c) => !c.criterion.timeRestrictionAllowed)
    );
  }, [selectedInclusionCriteria]);

  return (
    <>
      <div className="flex flex-col h-full min-h-0 bg-[#fafafa]">
        <FeasibilityQueryControl
          completedFilter={incompleteFilterCount === 0}
          createQueryData={createQueryData}
        />
        <div className="flex flex-col flex-1 min-h-0 max-w-240 w-full px-5 py-5 mx-auto overflow-hidden">
          <Card
            className="flex flex-col flex-1 min-h-0 py-0"
            bodyClassName="p-0 flex flex-col flex-1 min-h-0 gap-1"
          >
            <div className="flex justify-between items-center pt-3">
              <div className="flex gap-2">
                {incompleteFilterCount > 0 && (
                  <>
                    <img src={warningIcon} className="inline w-4 mr-1" />
                    <p className="text-sm">
                      {warningMessages.incompletedFilterCount +
                        incompleteFilterCount}
                    </p>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-col h-full min-h-0 gap-4 py-4">
              <GlobalFilterPanel
                onHandleConfirmation={handleConfirmation}
                hasNoTimeRestriction={hasNoTimeRestriction}
              />
              <ConfirmationModal
                open={confirmationModal.open}
                title={confirmationModal.title}
                message={confirmationModal.message}
                options={confirmationModal.options}
                onClick={handleConfirmationChoice}
              />
              <div className="flex-1 min-h-0">
                {inclusionCriteria.criteria.map((c, i) => (
                  <div key={i}>
                    {c.criterion.timeRestriction?.afterDate} |{" "}
                    {c.criterion.timeRestriction?.beforeDate}
                  </div>
                ))}
                <FeasibilityCriteriaPanel
                  key="inclusionCriteria"
                  label={commonTexts.inclusionCriteria}
                  selectedCriteria={selectedInclusionCriteria}
                  onRemoveCriterion={removeCriterion}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
};

export default FeasibilityQueryPanel;
