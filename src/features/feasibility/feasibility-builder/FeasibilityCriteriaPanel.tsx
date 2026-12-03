/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import useCriteriaDnD from "./hooks/useCriteriaDnD";
import FeasibilityCriteriaSortableList from "./FeasibilityCriteriaSortableList";
import type { SelectedCriteria } from "./types";
import Card from "@/components/ui/Card";
import { useSelectedCriteriaStore } from "@app/store/selected-criteria-store";
import { buttonLabels } from "@/app/constants/uiTexts";
import { Button } from "@/components/ui/buttons/Button";
import { useFeasibilityQuery } from "@/app/hooks/useFeasibilityQuery";

type FeasibilityCriteriaPanelProps = {
  label: string;
  selectedCriteria: SelectedCriteria;
  onRemoveCriterion: (uid: string) => void;
};

const FeasibilityCriteriaPanel = ({
  label,
  selectedCriteria,
  onRemoveCriterion,
}: FeasibilityCriteriaPanelProps) => {
  const clearSelectedCriteria = useSelectedCriteriaStore(
    (s) => s.clearSelectedCriteria,
  );
  const { clearRunningQuery } = useFeasibilityQuery();
  const {
    dropZoneClasses,
    handleDragOver,
    handleDragLeave,
    handleCriteriaDrop,
  } = useCriteriaDnD();

  const removeCriterion = (uid: string) => {
    onRemoveCriterion(uid);
  };

  const isResetActived = selectedCriteria.criteria.length > 0;

  const resetQueryData = () => {
    clearRunningQuery();
    clearSelectedCriteria();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex justify-between items-center">
        <p className="shrink-0 p-2 text-lg font-medium">Einschlusskriterien</p>
        <Button
          id="reset-query"
          type="tertiary"
          label={buttonLabels.resetCriteria}
          className="text-gray-700 font-medium"
          isActive={isResetActived}
          onClick={resetQueryData}
        />
      </div>

      <Card className="flex-1 min-h-0">
        <div
          className={`flex flex-1 min-h-0 flex-col overflow-y-auto ${dropZoneClasses(
            "inclusionCriteria",
          )} ${
            selectedCriteria.criteria.length === 0
              ? "items-center justify-center"
              : ""
          }`}
          onDragOver={handleDragOver("inclusionCriteria")}
          onDragLeave={handleDragLeave("inclusionCriteria")}
          onDrop={handleCriteriaDrop("inclusionCriteria")}
        >
          {selectedCriteria.criteria.length === 0 ? (
            <p className="text-sm text-gray-500 text-center">
              Merkmale hierher ziehen, um sie als {label} zu übernehmen.
            </p>
          ) : (
            <div className="flex flex-col">
              <FeasibilityCriteriaSortableList
                selectedCriteria={selectedCriteria}
                onRemove={(uid) => removeCriterion(uid)}
              />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default FeasibilityCriteriaPanel;
