/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import type { ReactNode } from "react";

export const uiMessages = {
  confirmDeleteQuery: (name: string): ReactNode => (
    <span>
      Sind Sie sicher, dass Sie die Abfrage <strong>"{name}"</strong> löschen
      möchten?
    </span>
  ),
  overwriteQuery: (name: string): ReactNode => (
    <span>
      Die gespeicherte Abfrage <strong>"{name}"</strong> existiert bereits.{" "}
      <br /> Möchten Sie diese durch die aktuelle Abfrage ersetzen?
    </span>
  ),
};
