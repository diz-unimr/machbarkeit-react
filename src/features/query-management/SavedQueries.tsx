/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

import { useState } from "react";
import { Bookmark, Check, Pencil, X } from "lucide-react";
import QueryDetails from "./QueryDetails";
import SaveFileInput from "@/components/ui/inputs/SaveFileInput";
import ActionsButton from "@components/ui/buttons/ActionsButton";
import CollapsiblePanel from "@/components/ui/CollapsiblePanel";
import { TableHeader, TableRow, TableCell } from "@/components/ui/QueryTable";
import type {
  Attribute,
  QueryReference,
  SavedQuery,
} from "@/features/query-management/types";
import {
  commonTexts,
  subtitleTexts,
  titleTexts,
  validationMessages,
} from "@/app/constants/uiTexts";
import type { RenameResult } from "../../app/hooks/useSavedQueries";
import { formatDateTime } from "@/app/utils/formatDateTime";
import { toastError } from "@/app/utils/toastNotification";

type SaveQueryProps = {
  savedQueries: SavedQuery[];
  onEdit: (queryReference: QueryReference) => void;
  onRename: (id: string, newName: string) => Promise<RenameResult>;
  onDelete: (queryReference: QueryReference) => void;
};

const SavedQueries = ({
  savedQueries,
  onEdit,
  onRename,
  onDelete,
}: SaveQueryProps) => {
  const [expandedQueryId, setExpandedQueryId] = useState<string | null>(null);
  const [isSavedQueriesExpanded, setIsSavedQueriesExpanded] =
    useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [editingQueryId, setEditingQueryId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  const savedQueries1: SavedQuery[] = [
    {
      id: "ac7123-1458-43bf-be1d-a04fd5a2cb85",
      createdAt: "2026-11-25T13:41:42.152517489Z",
      updatedAt: "2026-11-25T13:41:42.152517489Z",
      query: {
        version: "1.0.0",
        display: "Feasibility Query",
        inclusionCriteria: [
          [
            {
              id: "dfdff0ed-1ade-74d4-46b4-1b87c6798fdb",
              termCodes: [
                {
                  code: "29463-7",
                  system: "http://loinc.org",
                  display: "Body weight",
                  version: null,
                },
              ],
              context: {
                code: "Vitaldaten",
                display: "Vitaldaten",
                system: "fdpg.mii.cds",
                version: "2.2.0",
              },
              isLocalFilter: false,
            },
          ],
        ],
        exclusionCriteria: [],
      },
    },
    {
      id: "123455",
      createdAt: "2026-11-25T13:41:42.152517489Z",
      updatedAt: "2026-11-25T13:41:42.152517489Z",
      query: {
        version: "",
        display: "",
      },
    },
    {
      id: "123466",
      createdAt: "2026-11-25T13:41:42.152517489Z",
      updatedAt: "2026-11-25T13:41:42.152517489Z",
      query: {
        version: "",
        display: "",
      },
    },
  ];

  const handleSaveName = async (id: string, name: string) => {
    try {
      const result = await onRename(id, name);

      if (!result.success) {
        setErrorMessage(
          result.error === "NAME_REQUIRED"
            ? validationMessages.nameRequired
            : validationMessages.nameDuplicated,
        );
        return;
      }

      setErrorMessage("");
      setEditingQueryId(null);
    } catch (_error) {
      toastError("Abfrage konnte nicht umbenannt werden");
    }
  };

  const savedQueryAttributes: Attribute<SavedQuery>[] = [
    {
      name: "Name",
      showInRow: true,
      columnWidth: "minmax(0,2fr)",
      className:
        "min-w-0 max-w-[90%] text-left ml-2 lg:ml-6 2xl:ml-10 truncate",
      render: (savedQuery1: SavedQuery) => {
        const isEditing = editingQueryId === savedQuery1.id;
        const handleNameChange = (name: string) => {
          setNewName(name);
          setErrorMessage("");
        };
        return (
          <>
            {isEditing ? (
              <div
                className="flex items-start h-full min-w-0 gap-2"
                onClick={(event) => event.stopPropagation()}
              >
                <SaveFileInput
                  newName={newName}
                  handleNameChange={handleNameChange}
                  errorMessage={errorMessage}
                />
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => {
                      handleSaveName(savedQuery1.id, newName);
                    }}
                    title="Speichern"
                    className="h-8 w-8 shrink-0 flex items-center justify-center"
                  >
                    <Check className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingQueryId(null)}
                    title="Abbrechen"
                    className="h-8 w-8 shrink-0 flex items-center justify-center"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center h-full min-w-0 gap-2">
                <span className="flex-1 min-w-0 truncate">
                  {savedQuery1.query.display || commonTexts.unnamedQuery}
                </span>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setEditingQueryId(savedQuery1.id);
                    setNewName(
                      savedQuery1.query.display || commonTexts.unnamedQuery,
                    );
                  }}
                  title="Umbenennen"
                  className="h-8 w-8 shrink-0 flex items-center justify-center"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            )}
          </>
        );
      },
    },
    {
      name: "Erstelldatum",
      showInRow: true,
      columnWidth: "minmax(0,0.8fr)",
      className: "",
      render: (savedQuery: SavedQuery) => {
        const { date, time } = formatDateTime(savedQuery.createdAt);
        return (
          <>
            <div>{date}</div>
            <div className="text-xs text-[#64748B]">{time}</div>
          </>
        );
      },
    },
    {
      name: "Letzte Änderung",
      showInRow: true,
      columnWidth: "minmax(0,1.2fr)",
      className: "",
      render: (savedQuery: SavedQuery) => {
        const { date, time } = formatDateTime(savedQuery.updatedAt);
        return (
          <>
            <div>{date}</div>
            <div className="text-xs text-[#64748B]">{time}</div>
          </>
        );
      },
    },
    {
      name: "Aktionen",
      showInRow: true,
      columnWidth: "minmax(0,0.8fr)",
      className: "justify-center",
      render: (savedQuery: SavedQuery) => {
        const queryReference: QueryReference = {
          type: "queryJob",
          id: savedQuery.id,
          name: savedQuery.query.display || commonTexts.unnamedQuery,
          query: savedQuery.query,
        };
        return (
          <div className="lg:pl-2" onClick={(event) => event.stopPropagation()}>
            <ActionsButton
              actions={["edit", "delete"]}
              onEdit={() => {
                onEdit(queryReference);
              }}
              onDelete={() => {
                onDelete(queryReference);
              }}
            />
          </div>
        );
      },
    },
  ];

  const gridClass = {
    gridTemplateColumns: savedQueryAttributes
      .map((attribute) => attribute.columnWidth)
      .join(" "),
  };

  return (
    <CollapsiblePanel
      icon={<Bookmark size={24} strokeWidth={2.5} color="#16A34A" />}
      iconBg="#DCFCE7"
      title={titleTexts.savedQueriesCard}
      subtitle={subtitleTexts.savedQueriesCard}
      isPanelExpanded={isSavedQueriesExpanded}
      onToggleCriteriaPanel={() => setIsSavedQueriesExpanded((prev) => !prev)}
    >
      <div className="min-h-0 flex-1 flex flex-col gap-5 overflow-hidden">
        <div className="min-h-0 flex-1 flex flex-col gap-3 overflow-hidden">
          <TableHeader gridClass={gridClass}>
            {savedQueryAttributes.map((attribute) => (
              <TableCell key={attribute.name}>{attribute.name}</TableCell>
            ))}
          </TableHeader>
          <div
            className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden"
            style={{ scrollbarGutter: "stable" }}
          >
            {savedQueries.length === 0 ? (
              <div className="flex h-full min-h-full flex-col gap-2 items-center justify-center">
                <p className="py-5 text-center text-gray-500">
                  {commonTexts.noQueries}
                </p>
              </div>
            ) : (
              savedQueries.map((savedQuery) => {
                const isExpanded = expandedQueryId === savedQuery.id;

                return (
                  <div key={savedQuery.id}>
                    {/* {isExpanded
                      ? "overflow-hidden rounded-lg border border-blue-300"
                      : ""} */}
                    <TableRow
                      gridClass={gridClass}
                      isExpanded={false}
                      onClick={() =>
                        setExpandedQueryId((currentId) =>
                          currentId === savedQuery.id ? null : savedQuery.id,
                        )
                      }
                    >
                      {savedQueryAttributes.map((attribute) => (
                        <TableCell
                          key={attribute.name}
                          className={attribute.className}
                        >
                          {attribute.render
                            ? attribute.render(savedQuery)
                            : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                    {/* {isExpanded && (
                        <div className="bg-blue-50 p-2">
                          <QueryDetails
                            expandedQueryId={expandedQueryId}
                            queryDetails={savedQuery}
                            attributes={savedQueryAttributes}
                          />
                        </div>
                      )} */}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </CollapsiblePanel>
  );
};

export default SavedQueries;
