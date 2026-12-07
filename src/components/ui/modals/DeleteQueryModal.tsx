/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
    SPDX-License-Identifier: AGPL-3.0-or-later */

import { Button } from "@/components/ui/buttons/Button";
import PopupModal from "@/components/ui/modals/PopupModal";
import { buttonLabels } from "@/app/constants/uiTexts";
import { type ReactNode } from "react";

type DeleteQueryModalProps = {
  title: string;
  subtitle?: string;
  message?: string | ReactNode;
  open: boolean;
  onDeleteFile: () => void;
  onCancel: () => void;
};

const DeleteQueryModal = ({
  title,
  subtitle,
  message,
  open,
  onDeleteFile,
  onCancel,
}: DeleteQueryModalProps) => {
  return (
    <PopupModal open={open} title={title} subtitle={subtitle} message={message}>
      <div className="flex gap-3 justify-end">
        <Button
          id="cancel-delete-btn"
          label={buttonLabels.cancel.toLocaleUpperCase("de-DE")}
          type="secondary"
          onClick={() => {
            onCancel();
          }}
        />
        <Button
          id="confirm-delete-btn"
          type="primary"
          label={buttonLabels.delete.toLocaleUpperCase("de-DE")}
          className="bg-red-800 text-white border-red-800 hover:bg-red-800"
          onClick={() => {
            onDeleteFile();
          }}
        />
      </div>
    </PopupModal>
  );
};

export default DeleteQueryModal;
