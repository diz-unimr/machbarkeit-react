/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import type { ReactNode } from "react";

export const toastMessages = {
  success: {
    saveQueryTitle: "Abfrage erfolgreich gespeichert",
    saveQueryDescription: (name: string): ReactNode => (
      <>
        Die Abfrage <strong>"{name}"</strong> wurde erfolgreich gespeichert.
      </>
    ),

    deleteQueryTitle: "Abfrage erfolgreich gelöscht",
    deleteQueryDescription: (name: string): ReactNode => (
      <>
        Die Abfrage <strong>"{name}"</strong> wurde erfolgreich gelöscht.
      </>
    ),
  },

  error: {
    loadQueryDataTitle: "Fehler beim Laden der Abfragedaten",
    loadQueryDataDescription:
      "Die Abfragedaten konnten nicht geladen werden. Bitte versuchen Sie es erneut.",
    renameSavedQueryTitle: "Fehler beim Umbenennen der Abfrage",
    renameSavedQueryDescription:
      "Die Abfrage konnte nicht umbenannt werden. Bitte versuchen Sie es erneut.",
    saveQueryTitle: "Abfrage konnte nicht gespeichert werden",
    saveQueryDescription: "Bitte versuchen Sie es erneut.",
    deleteQueryTitle: "Abfrage konnte nicht gelöscht werden",
    deleteQueryDescription: "Bitte versuchen Sie es erneut.",
    renameFailedTitle: "Abfrage konnte nicht umbenannt werden",
  },
};
