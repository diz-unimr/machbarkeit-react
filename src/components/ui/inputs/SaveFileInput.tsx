/* SPDX-FileCopyrightText: Nattika Jugkaeo <nattika.jugkaeo@uni-marburg.de>
SPDX-License-Identifier: AGPL-3.0-or-later */

type SaveFileInputProps = {
  newName: string;
  handleNameChange: (name: string) => void;
  errorMessage?: string;
};
const SaveFileInput = ({
  newName,
  handleNameChange,
  errorMessage,
}: SaveFileInputProps) => {
  return (
    <div className="flex flex-col min-w-0 h-full w-full gap-1">
      <input
        type="text"
        value={newName}
        onChange={(e) => handleNameChange(e.target.value)}
        autoFocus
        className="h-10! min-w-0 flex shrink-0 border rounded px-2 text-sm leading-normal"
      />
      {errorMessage && (
        <span className="text-red-500 text-xs pl-2">{errorMessage}</span>
      )}
    </div>
  );
};

export default SaveFileInput;
