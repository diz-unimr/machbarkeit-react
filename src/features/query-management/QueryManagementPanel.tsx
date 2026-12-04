/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { useState } from "react";
import QueryJobs from "./QueryJobs";
import useQueries from "@features/query-management/hooks/useQueries";
import SavedQueries from "./SavedQueries";
import handleSelectedQuery from "@/app/utils/loadSelectedQuery";
import type { QueryReference, SavedQuery } from "./types";
import { useSelectedCriteriaStore } from "@/app/store/selected-criteria-store";
import { useFeasibilityQuery } from "@/app/hooks/useFeasibilityQuery";
import { titleTexts, subtitleTexts } from "@/app/constants/uiTexts";
import { uiMessages } from "@/app/constants/uiMessages";
import SaveQueryModal from "@/components/ui/modals/SaveQueryModal";
import { toastError, toastSuccess } from "@/app/utils/toastNotification";
import useSavedQueries, {
  type RenameResult,
} from "@/app/hooks/useSavedQueries";
import { toastMessages } from "@/app/constants/toastMessages";
import { ConfirmationModal } from "@/components/ui/modals/ConfirmationModal";
import type { ConfirmationConfig } from "@/components/ui/modals/types";
import { useConfirmation } from "@/app/hooks/useConfirmation";
import { useConfirmDuplicateName } from "@/app/hooks/useConfirmDuplicateName";

type QueryManagementPanelProps = {
  onFeasibility: () => void;
};

const QueryManagementPanel = ({ onFeasibility }: QueryManagementPanelProps) => {
  const [saveModalOpen, setSaveModalOpen] = useState<boolean>(false);
  const [selectedQuery, setSelectedQuery] = useState<QueryReference | null>(
    null,
  );
  const { queryJobs, savedQueries } = useQueries();
  const { saveQuery, renameSavedQuery, deleteSavedQuery } = useSavedQueries();
  const { confirmationModal, requestConfirmation, handleConfirmationChoice } =
    useConfirmation();
  const { confirmDuplicateName } = useConfirmDuplicateName(requestConfirmation);
  const { startQuery } = useFeasibilityQuery();

  const setSelectedCriteria = useSelectedCriteriaStore(
    (s) => s.setSelectedCriteria,
  );

  const onStart = (queryReference: QueryReference) => {
    // Start query
    if (!queryReference.query) return;
    startQuery(queryReference.query); // name
  };

  const onEdit = async (queryReference: QueryReference) => {
    if (!queryReference.query) return; // Warning?

    handleSelectedQuery(queryReference.query, setSelectedCriteria); //fileName: "Neue Abfrage"
    onFeasibility();
  };

  const onSave = (queryReference: QueryReference) => {
    if (!queryReference.query) return;

    setSelectedQuery(queryReference);
    setSaveModalOpen(true);
  };

  const handleSaveQuery = async (fileName: string): Promise<boolean> => {
    try {
      const result = await saveQuery(
        fileName,
        selectedQuery!.query,
        confirmDuplicateName,
      );

      if (!result.success) {
        if (result.error === "NAME_REQUIRED") {
          console.error("Query name is required.");
          return false;
        }
        if (result.error === "CANCELLED") {
          return false;
        }
      }

      setSaveModalOpen(false);
      setSelectedQuery(null);

      toastSuccess(
        toastMessages.success.saveQueryTitle,
        toastMessages.success.saveQueryDescription(fileName),
      );
      return true;
    } catch (_error) {
      toastError(
        toastMessages.error.saveQueryTitle,
        toastMessages.error.saveQueryDescription,
      );
      return false;
    }
  };

  const onDelete = async (queryReference: QueryReference) => {
    const config: ConfirmationConfig = {
      title: titleTexts.deleteQuery,
      message: uiMessages.confirmDeleteQuery(queryReference.name),
      options: ["cancel", "delete"],
    };

    const choice = await requestConfirmation(config);

    if (choice === "cancel") return;
    if (choice === "delete") {
      if (!queryReference) {
        toastError(
          toastMessages.error.deleteQueryTitle,
          toastMessages.error.deleteQueryDescription,
        );
        return;
      }

      // Delete query
      try {
        deleteSavedQuery(queryReference.id);
        toastSuccess(
          toastMessages.success.deleteQueryTitle,
          toastMessages.success.deleteQueryDescription(queryReference.name),
        );
      } catch (_error) {
        toastError(
          toastMessages.error.deleteQueryTitle,
          toastMessages.error.deleteQueryDescription,
        );
      }
    }
  };

  const onRename = async (id: string, name: string): Promise<RenameResult> => {
    // Rename saved query
    const result = await renameSavedQuery(id, name);
    return result;
  };

  return (
    <div className="flex flex-1 min-h-0 h-full w-full flex-col gap-6">
      <QueryJobs queryJobs={queryJobs} onEdit={onEdit} onSave={onSave} />
      <SavedQueries
        savedQueries={savedQueries}
        onStart={onStart}
        onEdit={onEdit}
        onRename={onRename}
        onDelete={onDelete}
      />

      <SaveQueryModal
        title={titleTexts.saveQuery}
        subtitle={subtitleTexts.saveQueryJobs}
        fileName={selectedQuery?.name || ""}
        open={saveModalOpen}
        onSaveFile={handleSaveQuery}
        onCancel={() => setSaveModalOpen(false)}
      />

      <ConfirmationModal
        open={confirmationModal.open}
        title={confirmationModal.title}
        message={confirmationModal.message}
        options={confirmationModal.options}
        onClick={handleConfirmationChoice}
      />
    </div>
  );
};

export default QueryManagementPanel;
