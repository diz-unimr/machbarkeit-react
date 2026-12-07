/* eslint-disable react-hooks/exhaustive-deps */
/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { useEffect, useState } from "react";
import { CircleAlert } from "lucide-react";
import { Button } from "@components/ui/buttons/Button";
import ButtonContainer from "@components/ui/buttons/ฺButtonContainer";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import type {
  FeasibilityQueryData,
  SelectedCriteria,
} from "@/features/feasibility/feasibility-builder/types";
import { useFeasibilityQuery } from "@/app/hooks/useFeasibilityQuery";
import { useResetQueryData } from "@/app/hooks/useResetQueryData";
import { useConfirmation } from "@/app/hooks/useConfirmation";
import useSavedQueries from "@/app/hooks/useSavedQueries";
import { useConfirmDuplicateName } from "@/app/hooks/useConfirmDuplicateName";
import useFilterStore from "@/app/store/filter-store";
import { useSelectedCriteriaStore } from "@/app/store/selected-criteria-store";
import useFeasibilityQueryStore from "@/app/store/feasibility-query-store";
import {
  buttonLabels,
  commonTexts,
  validationMessages,
} from "@/app/constants/uiTexts";
import { toastMessages } from "@/app/constants/toastMessages";
import { getIncompleteFilterCount } from "@/app/utils/getIncompleteFilterCount";
import { toastError, toastSuccess } from "@/app/utils/toastNotification";

const FeasibilityQueryControl = ({
  completedFilter,
  createQueryData,
}: {
  completedFilter: boolean;
  createQueryData: (
    name: string,
    selectedCriteria: SelectedCriteria,
  ) => FeasibilityQueryData | null;
}) => {
  const selectedInclusionCriteria = useSelectedCriteriaStore(
    (s) => s.selectedInclusionCriteria,
  );

  const [isButtonHovered, setIsButtonHovered] = useState(false);
  const [queryName, setQueryName] = useState<string>(
    selectedInclusionCriteria.name || "",
  );

  const { resetQueryData } = useResetQueryData();
  const { startQuery, stopQuery, clearRunningQuery } = useFeasibilityQuery();
  const editingFilters = useFilterStore((s) => s.editingFilters);
  const globalFilter = useFilterStore((s) => s.globalFilter);
  const isQueryRunning = useFeasibilityQueryStore((s) => s.isQueryRunning);
  const { saveQuery } = useSavedQueries();
  const { confirmationModal, requestConfirmation, handleConfirmationChoice } =
    useConfirmation();
  const { confirmDuplicateName } = useConfirmDuplicateName(requestConfirmation);
  
  const incompleteFilterCount = getIncompleteFilterCount({
    scope: "all",
    editingFilters: editingFilters,
    criteria: selectedInclusionCriteria.criteria,
  });

  const toggleQuery = async (name: string) => {
    if (isQueryRunning) {
      // Stop Query
      stopQuery();
      return;
    }
    // Start Query
    const queryData = createQueryData(name, selectedInclusionCriteria);
    if (!queryData) return;
    startQuery(queryData);
  };

  const handleSaveQuery = async () => {
    const fileName = queryName.trim() || commonTexts.unnamedQuery;
    const queryData = createQueryData(fileName, selectedInclusionCriteria);
    if (!queryData) return;

    setQueryName(fileName.trim() || commonTexts.unnamedQuery);

    try {
      const result = await saveQuery(fileName, queryData, confirmDuplicateName);

      if (!result.success) {
        if (result.error === "NAME_REQUIRED") {
          console.error("Query name is required.");
          return;
        }
        if (result.error === "CANCELLED") {
          return;
        }
      }

      toastSuccess(
        toastMessages.success.saveQueryTitle,
        toastMessages.success.saveQueryDescription(fileName),
      );
    } catch (_error) {
      toastError(
        toastMessages.error.saveQueryTitle,
        toastMessages.error.saveQueryDescription,
      );
    }
  };

  const isButtonActive =
    incompleteFilterCount === 0 &&
    selectedInclusionCriteria.criteria.length > 0;

  useEffect(() => {
    resetQueryData();
  }, []);

  useEffect(() => {
    setQueryName(selectedInclusionCriteria.name || "");
  }, [selectedInclusionCriteria.name]);

  useEffect(() => {
    clearRunningQuery();
  }, [selectedInclusionCriteria, globalFilter]);

  return (
    <div className="flex h-15 bg-white border-b-[1.5px] border-(--color-border)">
      <div className="flex w-full max-w-240 justify-between items-center m-auto px-8">
        <div className="relative flex flex-col w-full min-h-9 px-2">
          <input
            onChange={(e) => {
              setQueryName(e.target.value);
            }}
            id="query-name"
            type="text"
            value={queryName}
            placeholder="Abfragename ( z.B. Diabetes Typ 2 )"
            className="min-w-20 w-full h-full shrink-0 truncate rounded-md! border! border-[#D8DFE4]! outline-0 px-3 text-sm"
          />
          {isButtonHovered && isButtonActive && !queryName.trim() && (
            <span className="absolute top-full left-2 flex gap-1 bg-white text-red-500 text-xs pl-2 mt-1 items-center">
              <CircleAlert className="h-3.5 w-3.5" color="#fb2c36" />{" "}
              {validationMessages.nameRequired}
            </span>
          )}
        </div>
        <ButtonContainer className="p-0">
          <div className="relative inline-flex group">
            <span
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
            >
              <Button
                id={"save-query"}
                label={buttonLabels.saveQuery}
                type="secondary"
                className="m-0! font-medium!"
                isActive={isButtonActive && !!queryName.trim()}
                onClick={handleSaveQuery}
              />
            </span>
          </div>
          <Button
            id="start-query"
            type="primary"
            label={
              !isQueryRunning ? buttonLabels.startQuery : buttonLabels.stopQuery
            }
            isActive={
              completedFilter && selectedInclusionCriteria.criteria.length > 0
            }
            onClick={() => {
              const name = queryName.trim() || commonTexts.unnamedQuery;
              if (!queryName.trim()) setQueryName(name);
              toggleQuery(name);
            }}
          />
        </ButtonContainer>
        <ConfirmationModal
          open={confirmationModal.open}
          title={confirmationModal.title}
          message={confirmationModal.message}
          options={confirmationModal.options}
          onClick={handleConfirmationChoice}
        />
      </div>
    </div>
  );
};

export default FeasibilityQueryControl;
