# Tabs and window management

Every file you open lives in one window. As in a web browser, you move between them by clicking tabs in the tab strip at the top.

![The tab strip: Home plus two documents](img/tabs.png)

## Basics

- **Switch tabs**: click a tab. **Ctrl+Tab** goes to the next tab and **Ctrl+Shift+Tab** to the previous one (Ctrl on macOS too). When there are more tabs than fit in the strip, roll the mouse wheel over the tab strip to scroll it sideways.
- **Close**: click the × on the tab, or press ⌘W/Ctrl+W. If there are unsaved changes, you are asked first.
- **New**: press the **+** (New tab) button right after the last tab. It stays in view even when you scroll a long tab strip sideways. Its menu offers Mind Map, AI HWP, AI Slides, Hanpan templates…, AI Docs, AI Sheets, AI Design, AI Markdown, AI HTML, AI Photo, AI Illustration, AI Drawing and AI PDF, or **Open…** to open a file. AI HWP and Hanpan templates… show only while the Korean document features are on.
- **Switching is immediate**: a tab switches the moment you press the mouse button, without waiting for you to release it.

## Rename: double-click a tab

**Double-click a file tab** and its title turns into an input box in place. Enter confirms and Esc cancels; clicking elsewhere also confirms. The Enter you press to finish composing Korean (or other input-method) text is not taken as confirming the name. The rename goes through the same checks as renaming in Home's list (characters that are not allowed, a file with the same name). The file on disk is renamed, and the recent list shows the new name.

## Drag to reorder

Drag a tab left or right to change the order. The neighbouring tabs move aside as you drag, and the new order is set the moment you release the mouse. A move of less than 4 pixels does not count as a drag, so a plain click never makes a tab wobble.

## The tab's right-click menu

Right-click a document tab to open its menu. The Home tab has no such menu. For a saved file, the file's path is shown greyed out at the top, so you can tell at once which file it is. The entries come in these groups. Entries that do not apply to that tab are greyed out and cannot be pressed.

- **Save**, **Save As…**, **Print…**.
- **Share…**, and **Send to another app**. Send to another app sends the content of this document to another Hanpan editor as a new document (for example from AI Docs to AI HWP). The original document stays as it is. Word and HWP documents also have **Save as My Form…**.
- **Rename**, **Duplicate (copy the saved file)**.
- **Move to a new window, half the screen each**, **Open in New Window**, and **Split Right** and **Split Down**, which divide the screen into two panes. A tab that is already in a pane also has **Unsplit** (see "Split view" below).
- **Copy path**, **Copy file name**, **Show in folder**, **Open with the default app**.
- **Move left**, **Move right**.
- **Close**, **Close other tabs**, **Close tabs to the right**, **Close all tabs**.
- **Reopen closed tab**: opens the tab you closed last again.

## Tear off into a window

**Drag a tab out of the tab strip**, or choose **Open in New Window** in its right-click menu, and that document opens in a window of its own. Drag that window back onto the tab strip and it becomes a tab again. You can edit and save in a detached window just as in the main one.

## The all-tabs list

When there are too many tabs to see in the strip, press the **All tabs** button (a small window icon) at the right end of the tab strip. Every open tab is listed. The list is never hidden behind the document. Pick one with the arrow keys and press Enter to open it.

## The toolbar row inside every editor

Every editor tab has a toolbar row of frequently used buttons at the top. Where they sit and how they look differs a little per editor.

- **Save** (⌘S/Ctrl+S) and **Save As**.
- **Undo / Redo**: you can undo many steps, and each editor (tab) keeps its own history.
- **Find** (Ctrl+F): opens that editor's find panel.
- **AutoSave** switch: when it is on, changes are saved to the file automatically every little while; when it is off, the file is saved only when you save it yourself. While there are unsaved changes, the tab or title shows an **Unsaved changes** mark.

## The Home tab

The leftmost Home tab cannot be closed. To get back to Home from any editor, click the Home tab or choose **File ▸ Back to Home** (Ctrl+Shift+H, ⇧⌘H on macOS) in the menu.

## Split view: two panes

**Drag a tab to the right edge of the window** and the screen splits into two panes. While you drag, the tab follows as a small window, and near the edge a **Split right** hint appears; drop it to get two side-by-side panes. Drop it on the bottom edge instead (the **Split below** hint) to get two stacked panes. The tab's right-click menu does the same with **Split Right** and **Split Down**, and a tab that is already in a pane also offers **Unsplit**.

- The dragged tab lands in the pane you dropped it on; the other pane keeps the document you were viewing a moment before.
- When it is the only document open, the same document is placed in both panes as a copy, so you can look at the beginning and the end together. A new document that has never been saved splits the same way.
- Drag the **divider** between the panes to change their share, double-click it for an even split, or push it all the way to one end to close that pane; the document stays open as a tab.

## One AI window that follows the focus

- Only one AI window is visible. The pane you are working in shows its AI window; the other pane's folds into a rail, and clicking a pane brings that pane's AI window forward.
- While folded, that pane's conversation and any AI work still running stay alive. Conversations are kept per document.
- **Two copies of the same document**: after saving in one pane, saving from the other asks "This document has changed elsewhere" before writing. AutoSave waits quietly instead.
- After a normal close, starting the app with no file brings back the last pair of split documents exactly as it was left; starting it with a file opens just that file. After a sudden shutdown, the previous tabs come back as described below.
- Home, help and present (preview) tabs cannot enter a pane; while one of them is up the panes hide for the moment and come back when you return to a document tab.

Three or more panes, splitting inside a detached window, and keeping the two copies in live sync are left for later.

## When the app or PC shuts off suddenly

While a document has unsaved changes, GenOffice keeps a recovery copy of it about every 30 seconds in the app's own data folder. Every editor does this, also for a new document you have never saved. Your file itself does not change until you save.

- **Your tabs come back**: if the app or the PC shut off without closing normally (a power cut, a crash, the app being forced to close, the PC shutting down or restarting for an update), the document tabs that were open come back the next time you start GenOffice, in the same order and with the split view if you had one. This also happens when you start it by opening a file.
- **One list on Home**: documents that still have unsaved content are listed together on the Home screen. Choose **Restore** or **Discard** for each one, or use **Restore all** or **Discard all**, then press **OK**. If another program or a sync service changed the file afterwards, **Discard** is selected at first so the file stays as it is now. If the original file can no longer be found, restoring opens the content as a new untitled document.
- **Decide later**: closing the list deletes nothing. When you first open one of those documents, a box with its name asks again; pressing Esc or closing the box restores it. If you do not need the restored content, close the document with **Don't Save**.
- **Tabs load when you open them**: restored tabs show their titles at once, but each document loads only when you first click its tab. Opening everything at once could make a PC that is short of memory shut off again.
- **When the PC shuts down**: if documents are unsaved, GenOffice does not ask whether to save. It keeps the copies, closes, and offers them at the next start.
- **Documents without a copy**: password-protected Excel, HWP and PDF files get no recovery copy, so their unsaved changes cannot be restored; a notice says so once when such a document opens. Save these often. Password-protected Word and PowerPoint documents get a copy locked with the same password.
- **CSV, older .xls and .tsv files**: AI Sheets keeps their copy as an untitled workbook. Restoring it opens an untitled workbook, and its first save suggests the original file's folder and name as .xlsx.

A copy is deleted when you save the document, close it with **Don't Save** or choose **Discard**, and also after 30 days without changes. After a normal close, GenOffice starts as before and brings no tabs back.

**This is not AutoSave.** AutoSave writes your changes into the file itself, and only after you have saved it once. A recovery copy never touches your file; it only keeps what you have not saved yet, until you save or discard it.
