# File operations: rename, delete, export

This chapter covers the file operations shared by every editor. Each editor's own export options are in that editor's chapter.

Hover over a file row on Home and a **⋯ button (More actions)** appears on its right. Click it to open a menu that gathers the actions below.

![A file row's ⋯ menu](img/file-ops.png)

## Rename

You can rename a file in two places. Both go through the same checks.

- On a file row on Home, click **⋯ ▸ Rename**.
- **Double-click a file tab** to rename it right there (see [Tabs and window management](help://tabs-and-windows)).

The rules: the extension (the end part such as .docx) is kept automatically. Characters a file name cannot contain, a trailing dot, and names Windows reserves (CON, NUL and so on) are refused with a message. A name that already exists in the same folder is blocked too. Renaming changes the real file name on disk, and the recent list and favorites follow it.

## Delete

- On Home, **⋯ ▸ Delete files** first shows which files will be deleted and asks you to confirm. When you confirm, the files are moved to the **Trash**, and you can restore them from the Windows Recycle Bin. The app keeps no undo of its own, so restoring happens in the trash, not in an app notice. If a file you are deleting is open in a tab, that tab is closed first, and you are asked about any unsaved changes.

## Duplicate

**⋯ ▸ Duplicate** creates a file named "<name> copy" in the same folder. If that name is taken, a number is added automatically, as in "<name> copy 2". The copy does not open by itself: it is added to the top of the **Recent** list, so it stays out of your way but is one click away.

## Save and Save As

- **Ctrl+S** (⌘S on a Mac) saves the current file. A document that has never been saved asks for a location and name first.
- **Save As** creates a new file and leaves the original as it is. Edits after that are saved to the new file.
- Every save first writes the whole file to a temporary file and then swaps it in with a single rename. So even if the app shuts off in the middle of a save, the original file is not damaged.
- AutoSave follows each editor's AutoSave switch. A new document with no file yet is autosaved only after its first save (see [Quick start](help://getting-started)).

## Export to PDF

- **AI Docs**: click File ▸ **Export as PDF…**. The PDF uses the same page breaks you see on screen.
- **AI Slides**: File ▸ **Export as PDF…** turns each slide into one PDF page. Hidden slides are left out. Text goes in as text, not as a picture, so you can select and search it in the PDF, and links on the slides can still be clicked. Only a slide that cannot be built this way goes in as a sharp PNG picture of the whole page. While it exports, the status line at the bottom shows "Exporting PDF…", and when it is done it shows where the file was saved.
- **AI Sheets**: File ▸ **Export as PDF…** follows the same page breaks as printing.
- An export draws the pages in a hidden window and then saves them as a PDF file where you chose.

## Export to Word / images

- **AI PDF ▸ PDF to Word**: turns a PDF file into a .docx file. The conversion happens on this PC, and complex layouts are carried over as closely as possible.
- **AI Docs** can export one PNG picture per page with File ▸ **Export as Images…**. AI Slides has a menu item with the same name that exports slides as PNG or JPG.

## Print

In each editor, File ▸ **Print…** (Ctrl+P, ⌘P on a Mac) opens the system print dialog. In AI PDF, pages print in the order and rotation you see now.

## Where untitled files live

The location you pick at the first save is the file's home. Before the first save, there is no file for the document on disk. What you have written is kept only as a recovery copy in the app's data folder, so it can come back if the app shuts off suddenly (see [Tabs and window management](help://tabs-and-windows)). AutoSave takes over after that first save.
