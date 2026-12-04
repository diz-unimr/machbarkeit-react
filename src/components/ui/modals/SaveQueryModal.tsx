/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import { Button } from "@/components/ui/buttons/Button";
import PopupModal from "@/components/ui/modals/PopupModal";
import InputTextField from "@components/ui/inputs/InputTextField";
import { buttonLabels, placeholderTexts } from "@/app/constants/uiTexts";
import { useEffect, useState } from "react";

type SaveQueryModalProps = {
  title: string;
  subtitle: string;
  fileName?: string;
  open: boolean;
  onSaveFile?: (fileName: string) => Promise<boolean>;
  onCancel: () => void;
};

const SaveQueryModal = ({
  title,
  subtitle,
  fileName,
  open,
  onSaveFile,
  onCancel,
}: SaveQueryModalProps) => {
  const [saveFileName, setSaveFileName] = useState<string>("");

  useEffect(() => {
    if (open) setSaveFileName(fileName?.trim() ?? "");
  }, [open, fileName]);

  return (
    <PopupModal open={open} title={title} subtitle={subtitle}>
      <div className="flex flex-col w-full gap-3">
        <InputTextField
          id="save-query-name"
          label={placeholderTexts.fileName}
          type="text"
          value={saveFileName}
          onChange={setSaveFileName}
          onClearText={() => setSaveFileName("")}
        />
        <div className="flex gap-3 justify-end">
          <Button
            id="cancel-save-btn"
            label={buttonLabels.cancel.toLocaleUpperCase("de-DE")}
            type="secondary"
            onClick={() => {
              onCancel();
              setSaveFileName("");
            }}
          />
          <Button
            isActive={saveFileName.trim().length > 0}
            id="confirm-save-btn"
            label={buttonLabels.save.toLocaleUpperCase("de-DE")}
            type="primary"
            onClick={async () => {
              const success = await onSaveFile?.(saveFileName);

              if (success) {
                setSaveFileName("");
              }
            }}
          />
        </div>
      </div>
    </PopupModal>
  );
};

export default SaveQueryModal;
