/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import type {
  ConfirmationChoice,
  ConfirmationConfig,
} from "@/components/ui/modals/types";
import { titleTexts } from "../constants/uiTexts";
import { uiMessages } from "../constants/uiMessages";

export const useConfirmDuplicateName = (
  requestConfirmation: (
    config: ConfirmationConfig,
  ) => Promise<ConfirmationChoice>,
) => {
  const confirmDuplicateName = async (name: string): Promise<boolean> => {
    const config: ConfirmationConfig = {
      title: titleTexts.overwriteQuery,
      message: uiMessages.overwriteQuery(name),
      options: ["cancel", "overwrite"],
    };

    const choice = await requestConfirmation(config);

    return choice === "overwrite";
  };

  return {
    confirmDuplicateName,
  };
};
