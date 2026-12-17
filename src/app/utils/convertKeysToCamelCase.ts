/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import lodash from "lodash";

export const convertKeysToCamelCase = (data: unknown): unknown => {
  if (Array.isArray(data)) {
    return data.map(convertKeysToCamelCase);
  }

  if (typeof data === "object" && data !== null) {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [
        lodash.camelCase(key),
        convertKeysToCamelCase(value),
      ]),
    );
  }

  return data;
};
