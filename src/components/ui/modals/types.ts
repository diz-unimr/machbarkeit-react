/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import type { ReactNode } from "react";

export type ConfirmationChoice =
  | "cancel"
  | "confirm"
  | "overwrite"
  | "delete"
  | "replace global"
  | "replace all";

export type ConfirmationOption = {
  value: ConfirmationChoice;
  label: string;
  variant?: "primary" | "danger" | "secondary";
};

export type ConfirmationConfig = {
  title: string;
  message: ReactNode;
  options: ConfirmationChoice[];
};

export type ConfirmationModalState = {
  open: boolean;
  title?: string;
  message?: string;
  options?: ConfirmationOption[];
  resolver?: (choice: ConfirmationChoice) => void;
};
