# The Home screen: where your files live

Home is the first screen you see when you start GenOffice. On the left is a sidebar for moving around, and on the right is a board of cards. Type a topic in the **Start** card at the top and press **Start a map** to open a mind map with that topic in the middle. The **Continue** card reopens recent documents; its **All N** button takes you to the full **Recent** list. On Korean screens another card shows Trend Radar's forecast for today, and clicking a field opens Trend Radar in your web browser. Press **AI briefing** on that card and the AI writes a briefing from today's forecast and opens it as a new document. Press the ▾ next to it to pick the document format (Word, HWP, mind map, PowerPoint, PDF). This needs a connected AI.

The **User guide** button next to the greeting at the top of the board opens the [Getting started with Hanpan](help://hanpan) chapter of this manual. Pressing F1 anywhere opens the manual too.

## Sidebar navigation

- **Home**: opens the board of cards. The app starts here.
- **Recent**: files you opened recently. Each row says when you opened it: today, yesterday, or the date.
- **Starred**: files you starred. Hover a file row and click the star to add or remove it. Choose **Move to group…** in the row's **⋯** menu to sort starred files into named groups; the Starred view lets you pick a group to show.
- **Ask AI**: the knowledge-base panel. Ask about your starred files and get answers that cite their sources (see below).
- **AI folder work**: an advanced feature where an AI (Claude Code, Codex or Antigravity) reads and changes the files in a folder directly. It opens in a new window. See [AI folder work (agent mode)](help://agent-mode) for more.
- **Google Drive**: see and open the files in your Google Drive from Home and edit them; saving uploads them back to Drive. Connect it under **Settings ▸ Integrations**. See [Google Drive](help://google-drive) for more.
- **Folders**: folders you added with **Add folder…** or dragged in from the file manager. For each folder you can open it, create subfolders in it, rename it and take it off the list. A folder that is no longer reachable (for example an unplugged USB drive) shows as "Not available" and can be taken off the list. **New folder** makes a new folder inside the selected one.
- **The row at the bottom**: shows whether AI is connected: **Connect AI** before, the name of the connected subscription after. Click it to open Settings.

There is no Trash entry in the sidebar. Deleted files go to the Windows Recycle Bin (the Trash on a Mac), and you restore them from there.

## The file list

Each row shows an icon, the file name, the modification date and more. The row's **⋯** menu has these entries.

- **Open**, and **Reveal in folder**, which shows where the file is in your file manager.
- **Copy path**: copies the file's full path.
- **Move to folder…**: opens a folder picker and actually moves the file. When the destination already has a file of that name, choose **Keep both**, **Replace** or cancel.
- **Rename**: renames the file in place. The extension stays as it is.
- **Star / Unstar**: stars stay after you restart the app, and follow a file when you rename it.
- **Duplicate**: makes a copy in the same folder.
- **Delete**: moves the file to the Recycle Bin. It does not delete it for good.
- **Remove from list**: shown only in the **Recent** view. It takes the entry off the list and leaves the file alone.

### Several files at once

Tick the checkbox at the start of a row, or ⌘/Ctrl-click rows, to pick several files. The checkbox in the header picks every file in the current list. A bar above the list shows how many you picked (**{n} selected**), with **Move to folder…** and **Delete files** for all of them. You can also drag the picked files onto a folder in the sidebar to move them.

## Search

Type in the search box at the top of the board (**Search file names and contents…**) and the results take the board's place. Clear the search or press Esc to go back to the board. It looks for two things at once.

- **File names**: files whose names contain your words are filtered right away.
- **File contents**: GenOffice reads the text inside your files in the background and builds an index (a lookup list) of it (docx/odt/xlsx/pptx/pdf/md/html and more). So searching for words in the body finds files too. Until the index is ready, recent files are searched first. Scope and detailed switches are under **Search settings**.

## Customize Home

Click **Customize Home** at the right end of the board's top row to change the cards. Changes are saved as you make them. When you are done, click **Done** or press Esc.

- Drag a card to move it, and drag its bottom-right corner to resize it. The card's **⋯** menu also lets you pick a size. Inside the **New** card, drag apps to reorder them, and click × to remove one from Home.
- **Add card** adds a quick note, favorites, folder view, clock & date or shortcut card. Cards you removed come back from here too. Home holds up to 24 cards.
- **Default layout** puts the default cards' order and size, and the apps shown on Home, back to how they started. Cards you added stay.
- **Arrange as a list** shows the cards and apps as a list, where you can reorder them with ↑↓, add or remove them and pick sizes without a mouse.

## New and All apps

The **New** card holds the apps you pinned to Home. Click an app to create a new file of that type and open its editor. Start writing right away, or let the AI draft for you (the **AI Assistant** button in the editor's ribbon, or the **Ask AI** button that appears next to selected text). The last slot, **All apps**, lists every app by group (Create documents, PDF · Convert, Graphics, Files). Search the box at the top by app name or by what an app does, open one of the three **Recently used apps** directly, or use an app's pin button to pin it to Home or remove it from Home. Apps that arrive in a new version carry a **New** badge. AI HWP, Hanpan templates and AI Design appear only while **Korean document features** is on in **Settings** (it is on from the start on Korean screens).

A new file is created in the folder currently selected in the sidebar. With no folder selected, it goes to the default save location.

What each app does:

- **Mind Map** (.xmind): opens a blank mind map. Sort your ideas into branches, then send them to a HWP report, a PowerPoint deck or a Word document. See [Getting started with Hanpan](help://hanpan).
- **AI HWP** (.hwp): opens a blank HWP document. Write point-form reports or official letters and let the AI edit them. See [AI HWP](help://hwp).
- **AI Docs** (.docx): opens a blank document in the AI Docs editor. The file is written to disk only at the **first save**. New documents open with the AI panel expanded. If you do not want the panel, choose **Off** or **Collapsed** under **AI panel** in Settings.
- **AI Sheets** (.xlsx): opens a blank workbook in the AI Sheets editor. Until you save, no file exists on disk; only the name is reserved for the first save. After the AI makes the first content, the file name can change to match the content.
- **AI Slides** (.pptx): opens a blank presentation in the AI Slides editor.
- **AI Markdown** (.md): opens a blank Markdown document in the AI Markdown editor.
- **AI HTML** (.html): opens a blank web page (HTML).
- **Hanpan templates**: opens the window where you pick templates such as official letters, reports and plans, statutory forms, and the templates you stored under **My templates**. See [Getting started with Hanpan](help://hanpan).
- **AI PDF** (.pdf): works differently from the others. It **immediately** creates a real blank one-page PDF file in the selected folder and opens it (AI PDF works on real files). Good for adding notes, redacting and adding text. The file name can change to match the content at the first save.
- **PDF tools**: opens a separate window for jobs such as merging, splitting and shrinking PDFs. The result is always saved as a new file. See [PDF tools](help://pdf-tools).
- **Markdown converter**: opens a window that turns Markdown text into files in several formats, such as HWP, Word and PDF, in one go. See [Getting started with Hanpan](help://hanpan).
- **AI Photo** (.psd): opens a blank photo document. Edit photos and ask the AI to do jobs such as removing a background. See [AI Photo and AI Illustration](help://graphics).
- **AI Illustration** (.ai · .svg): opens a blank drawing. Draw logos and pictures as vectors (pictures that stay sharp at any size). See [AI Photo and AI Illustration](help://graphics).
- **AI Design**: opens the design board in a new window for posters, card news and notices. See [Getting started with Hanpan](help://hanpan).
- **AI Drawing** (.ttukcad): opens a blank drawing. Build 3D models and edit DXF drawings. See [AI Drawing](help://cad).
- **Open Local File**: opens a file picker. It opens Word (.docx/.doc/.odt), Excel (.xlsx/.xlsm/.xls/.csv/.tsv), PowerPoint (.pptx/.ppt), PDF, Markdown (.md/.markdown), web pages (.html/.htm), HWP (.hwp/.hwpx), mind maps (.xmind), EPUB e-books and more. You can pick several files at once, and each file opens in its own tab. Plain-text files (.txt, .json) open too, in the AI Markdown editor's source view.

> Tip: **File ▸ New** in the menu makes the same kinds of documents. On Home, ⌘N/Ctrl+N opens a new AI Docs document. Dragging a file onto the window opens it right away.

## Ask your knowledge base

- Star files first. Any format the app can read will do. The top of the panel shows how many files are starred, and with none it tells you to star some first.
- Answers cite the files they came from. Click a citation to open that file in its editor. Save an answer as a file with **Save as Markdown** or **Save as Word**.
- It needs a connected AI; see [Subscription connection](help://subscription). The conversation is not saved: closing the app ends it.
- It searches the same index on this PC that Home search uses. Files that have disappeared drop out by themselves.
- If you made groups, pick **All** or one group under **Ask within** to ask about only those files.
