/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { useState } from "react";
import type { ConfirmationConfig, ConfirmationChoice } from "@components/ui/modals/types";

type ConfirmationModalState = ConfirmationConfig & {
  open: boolean;
  resolver?: (choice: ConfirmationChoice) => void;
};

export const useConfirmation = () => {
  const [confirmationModal, setConfirmationModal] = useState<ConfirmationModalState>({
    open: false,
    title: "",
    message: "",
    options: [],
  });

  const requestConfirmation = (
    config: ConfirmationConfig,
  ): Promise<ConfirmationChoice> => {
    return new Promise((resolve) => {
      console.log("resolver", resolve);
      setConfirmationModal({
        ...config,
        open: true,
        resolver: resolve,
      });
    });
  };

  const handleConfirmationChoice = (choice: ConfirmationChoice) => {
    confirmationModal.resolver?.(choice);

    setConfirmationModal({
      open: false,
      title: "",
      message: "",
      options: [],
    });
  };

  return {
    confirmationModal,
    requestConfirmation,
    handleConfirmationChoice,
  };
};
