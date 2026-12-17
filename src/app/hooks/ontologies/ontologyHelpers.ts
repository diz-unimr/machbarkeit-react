/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
	SPDX-License-Identifier: AGPL-3.0-or-later */

import type { Criterion, ModuleColorProps } from "@/app/types/ontologyTypes";

const matchesSearchTerm = (node: Criterion, term: string) => {
  if (!node.selectable) return false;
  const termLower = term.toLocaleLowerCase("de-DE");
  const displayMatch = node.display
    ?.toLocaleLowerCase("de-DE")
    .includes(termLower);
  const codeMatch = node.termCodes?.some((tc) =>
    tc.code?.toLocaleLowerCase("de-DE").includes(termLower),
  );
  return displayMatch || codeMatch;
};

export const setModuleColor = (
  nodes: Criterion[],
  color: ModuleColorProps | undefined,
) => {
  nodes.forEach((node) => {
    node.color = color;
    if (node.children && node.children.length > 0) {
      setModuleColor(node.children, color);
    }
  });
};

export const cloneSubtree = (node: Criterion): Criterion => ({
  ...node,
  children: node.children?.map(cloneSubtree),
});

export const collectMatches = (
  nodes: Criterion[],
  term: string,
): Criterion[] => {
  const results: Criterion[] = [];
  const exitingCodes = new Set<string>();

  const traverse = (node: Criterion) => {
    if (matchesSearchTerm(node, term)) {
      const key = `${node.termCodes[0].system}|${node.termCodes[0].code}`;
      // check if duplicate
      if (!exitingCodes.has(key)) {
        exitingCodes.add(key);
        results.push(cloneSubtree(node));
      }

      return;
    }

    node.children?.forEach(traverse);
  };

  nodes.forEach(traverse);
  return results;
};
