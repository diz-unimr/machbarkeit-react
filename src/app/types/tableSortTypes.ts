/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

export type SortDirection = "asc" | "desc";

export type SortConfig = {
  id: string;
  direction: SortDirection;
};
