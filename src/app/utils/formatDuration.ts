/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds} Sekunden`;
  }

  if (seconds < 3600) {
    return `${(seconds / 60).toFixed(1)} Minuten`;
  }

  return `${(seconds / 3600).toFixed(1)} Stunden`;
};
