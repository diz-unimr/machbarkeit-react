/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import type { ReactNode } from "react";
import Card from "../Card";

type PopupModalProps = {
  open: boolean;
  title?: string;
  subtitle?: string;
  message?: string | ReactNode;
  children: ReactNode;
};

const PopupModal = ({
  open,
  title = "Warnung",
  subtitle,
  message,
  children,
}: PopupModalProps) => {
  if (!open) return null;

  return (
    <div className="flex fixed inset-0 bg-black/50 items-center justify-center z-9999">
      <Card
        header={title}
        subHeader={subtitle}
        headerClassName="text-2xl border-b-1 border-gray-300"
        className="flex w-fit min-w-100 max-w-150 px-7"
      >
        <p className="max-h-[200px] mt-2 mb-5 overflow-y-auto leading-relaxed whitespace-pre-line break-words">
          {message}
        </p>
        <div className="flex gap-3 justify-center">{children}</div>
      </Card>
    </div>
  );
};
export default PopupModal;
