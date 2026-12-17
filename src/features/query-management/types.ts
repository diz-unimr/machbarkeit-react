/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import type { FeasibilityQueryData } from "../feasibility/feasibility-builder/types";

export type QueryJobStatus = "pending" | "completed" | "error";

export type QueryJob = {
  id: string;
  name: string;
  date: string;
  query: FeasibilityQueryData;
  status: QueryJobStatus;
  result: number;
  duration: string;
};

export type SavedQuery = {
  id: string;
  name: string;
  created: string;
  lastUpdated: string;
  query: FeasibilityQueryData;
};

export type QueryReference = {
  id: string;
  name: string;
  query: FeasibilityQueryData;
};

export type Attribute<T> = {
  sortId?: string;
  sortAccessor?: (item: T) => string | number | null;
  name: string;
  showInRow: boolean;
  columnWidth?: string;
  className?: string;
  render: (query: T) => React.ReactNode;
  renderDetail?: (query: T) => React.ReactNode;
};
