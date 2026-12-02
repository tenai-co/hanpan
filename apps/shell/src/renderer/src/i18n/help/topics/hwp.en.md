# AI HWP: Hangul documents

AI HWP is the editor for Hangul word processor documents (.hwp, .hwpx). It opens documents made in Hancom Hangul, lets you edit them, and saves them in the format they came in. Tell the AI assistant panel beside the document what you want, and the AI edits the document's text, tables and click-here fields (the boxes a form asks you to fill) directly. The editing surface is rhwp, an open-source Hangul editor.

## Creating and opening documents

- For a new document, click **AI HWP** (Reports · official letters) on the **New** card on Home. If it is not on the card, find it under **All apps**. A blank one-page A4 document opens as **Untitled HWP**.
- Alt+N in an AI HWP tab also opens a new HWP document. The Alt shortcuts in this article (Alt+N, Alt+O, Alt+S, Alt+V, Alt+P) work on Windows and Linux only.
- Open an existing document with **Open Local File** on Home, or **Open…** in the editor's **File** menu (Ctrl+O or Alt+O). Dragging a file into the window opens it too. Each document gets its own tab.
- To start from a template such as an official letter or a report, pick one in **Hanpan templates** on Home and click **Open as HWP**. A copy of the template opens in an AI HWP tab. See [Getting started with Hanpan](help://hanpan) for more.
- For a password-protected document, the editor asks for the password. A document with tracked changes shows only its current content with the changes applied, and a notice says that saving writes that content without the change history. A document whose change history cannot be stripped (.hwpx, and some .hwp files) is not saved at all; a message explains why.

## The screen

- AI HWP has no ribbon like AI Docs. Above the page is a menu bar much like Hancom Hangul's (**File**, **Edit**, **View**, **Insert**, **Format**, **Page**, **Table**, **Tools**) and a toolbar. The editor's menus come in Korean, English and Vietnamese; in any other app language they are in English. After you change the app language, a document that is already open switches its menus when you open it again.
- The strip at the very top holds the **Memos** button, the **Hanpan tools** button and the **Auto save** switch.
- Click the folded strip beside the document (**Open AI assistant**) to open the AI assistant panel. The panel appears only once a document is open.
- Shortcuts follow Hancom Hangul 2024's default keys. For example, Ctrl+N,T makes a table, Ctrl+N,P numbers the pages, and F5 starts a cell block in a table. The full list is in the HWP section of [Keyboard shortcuts](help://shortcuts).
- Ctrl+F5 starts presentation mode, which shows the document full screen. Press Esc to end it.

## Inserting pictures

- The toolbar's **Picture** button asks you to choose between **From This PC…** and **Find in Gongu…**. The **Insert** menu also has **Find in Gongu…** right under **Picture**.
- A Gongu picture goes in right after the paragraph with the caret. A credit line goes under the picture, and the same line goes into the "picture credits" list at the end of the document. Leave the credit lines in place.
- Gongu search needs a Gongu key in **Settings › Integrations** first. [Getting started with Hanpan](help://hanpan) explains how to get one.

## Memos

- Click **Memos** in the top strip to open the memo column beside the document. It lists the document's memos with their page numbers, each with **Edit** and **Delete**.
- Start a new memo with the **Add memo** button in the memo column, the memo item in the **Insert** menu, or the menu you get by right-clicking body text or a table cell. The memo goes on the selected text, or at the caret when nothing is selected. Type the memo and press Ctrl+Enter to save it.
- Memos cannot go inside headers, footers or footnotes, on a selection that spans several paragraphs, or on a range that already has a memo. A memo whose formatting differs from paragraph to paragraph, a memo that holds an object such as a table or picture, a memo placed in a header or footnote, and the memos of a password-protected document are read-only.
- While the memo window is open, typing and saving in the document are locked. Save or cancel the memo first.

## Saving

- **Save** (Ctrl+S or Alt+S) keeps the format the document came in: .hwp is written as HWP, .hwpx as HWPX.
- To change the format, choose **HWP Documents (HWP)** or **HWP Documents (HWPX)** as the file type in **Save As…** (Ctrl+Shift+S or Alt+V). The document's current format is at the top.
- The first save of a new document opens the **Save As** window, which asks where to save and under what name.
- The first time a file is overwritten, its previous content is kept next to it as `<file name>.bak`. A notice after saving names that file.
- When saving as .hwp, the app first reads back what it is about to write and checks that it matches the document on screen. If it does not, saving stops and the original file is left alone. In that case try saving as HWPX with **Save As**, or export a PDF.
- With **Auto save** on in the top strip, a document already saved to a file is saved every 30 seconds and when the window loses focus. A new untitled document is not auto-saved until its first save.
- If GenOffice closes unexpectedly, you can bring back unsaved changes the next time you start it or open that file again.

## Exporting and printing

- The top of the **File** menu holds GenOffice's **Open…**, **Save**, **Save As…**, **Export as PDF…**, **Export as Word Document…**, **Export as Images (All Pages)…**, **Export This Page as Image…** and **Print…**.
- **Export as PDF…** asks where to save, then makes the PDF file. When it is done, click **Open** or **Show in folder** in the notice. A long document takes a while, and there is no button to stop partway.
- **Export as Word Document…** carries paragraphs, tables and pictures over to .docx. Headers and footers, footnotes and endnotes, page numbers, memos, text boxes and shapes, and click-here fields are not carried over.
- **Export as Images (All Pages)…** saves one PNG per page (`name-1.png`, `name-2.png` …) into a folder you pick, and asks before replacing files with the same names. **Export This Page as Image…** saves only the page you are looking at.
- **Print…** (Ctrl+P or Alt+P) first shows a **Print Preview**. Clicking **Print** opens the system print dialog.

## Asking the AI assistant

- Type what you want in the AI assistant panel and press Enter. At first the panel offers **Summarize** and **Fix spelling and spacing** buttons. How the panel works in general is in [The AI assistant panel](help://ai-panel).
- The AI can do the following.
  - Read the document and answer questions about it, find and replace text, add and delete paragraphs
  - Insert tables, read existing tables, fill empty cells, turn tick boxes (□) into ☑, add and remove rows and columns, merge and split cells, colour cell backgrounds, delete tables
  - Fill click-here fields, add, edit and delete footnotes and endnotes, insert a table of contents and rewrite its page numbers
  - Change character formatting (bold, italic, underline, strikethrough, font, size, colour, highlight) and paragraph formatting (alignment, line spacing, indent, margins, space above and below), and apply, create and edit styles
  - Find and insert pictures (Gongu included), insert an attached picture, draw and insert a picture (only when a connection that can make pictures is set up), read a web address you give it, read memos
- Select text before you send, and **Selected: N words** appears above the input box: rewrite-style requests then apply to that part only. Click × to take the selection out of the request.
- The places the AI changed are marked on the page, and a **Changes made to the document: N** list follows the reply. Click a line to go to that place. **Undo these changes** reverts everything that request changed at once; **Hide marks** removes only the marks.
- If you edited the document after the AI did, **Undo these changes** does not work. Use the editor's undo (Ctrl+Z) instead.
- Give the AI files with the paperclip button under the input box, or drag them onto the panel. Pictures can be up to 5 MB each, 20 per message.
- If an edit would delete memos along with it, the AI asks first. Choose **Keep the memos** or **Continue and delete them**.
- The chat is kept per document: open that document again and open the AI panel, and the earlier chat is there. **New chat** clears only the screen.

## Hanpan tools (official-letter tools)

- Click **Hanpan tools** in the top strip for the tools below. Tools that change the document show the result in the tab right away; closing without saving leaves the document as it was.
- **Tidy the letter (dates, times, closing)**: writes dates as '2026. 5. 8.' and times as '14:30', and sets the closing '끝.' at the end of the body the way official letters need it.
- **Check the letter**: checks the 수신 (recipient) line, the 제목 (title) line, the closing '끝.', the order of item numbers (1. 가. 1) 가)) and the writing style against the official letter format, and lists what to fix. It does not change the document.
- **Tone for a generation**: pick the readers, **60s**, **40s** or **Gen MZ**, and the wording is rewritten for that generation.
- **Three-colour review**: highlights facts to verify in red, key points in blue, and numbers and dates in yellow.
- **Check picture credits**: checks that each picture in the body has a credit line, whether it comes with conditions of use, and whether it is in the picture credits list at the end. Pictures inside tables and text boxes are not checked.
- **Prompt builder (role, field, purpose, conditions, length)**: fill in the task, role, field, purpose, conditions, length and request, and a request for the AI is written for you. Click **Copy prompt** and paste it into the AI assistant panel.

## The Korean document features setting

- Turning off **Korean document features** in **Settings › General** hides **AI HWP**, **Hanpan templates** and **AI Design** on Home and the **Hanpan tools** button in AI HWP tabs. The Gongu card in **Settings › Integrations** is hidden too.
- Until you change this setting, it is on only when the app's language is Korean.

## What AI HWP cannot do

- It does not save password-protected documents, because saving here would write them without the password.
- It cannot save a document with its tracked-change history. When the history can be stripped it saves only the current content; when it cannot, it does not save.
- The AI does not change paragraph numbering, borders or page setup. It does not move, resize or delete pictures already in the document; it only adds new ones. It does not delete styles (a person does that in the F6 style dialog). It does not write memos.
- The table of contents the AI inserts is a borderless two-column table (title | page). It is not a Hancom Hangul contents field, so Hangul's "update contents" does not refresh it, and its page numbers can be about one page off from Hangul's.
- Footnotes and endnotes go only after text in the body, not inside table cells or text boxes. Rows and columns cannot be added to or removed from a table inside a table.
- No fonts come with the editor, so on a PC without Hancom's fonts the document shows in similar fonts.
