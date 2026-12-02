# AI Markdown

AI Markdown opens .md / .markdown files. .txt / .json files open straight into source view. You write on a formatted screen and, when you need to, edit the raw Markdown (the source) directly.

- **Open**: open a file from the file list on Home, or choose File ▸ **Open…**. The terminal commands can open files too. Create a new document with **AI Markdown** on Home.
- **Edit**: edit right on the formatted screen. GFM extensions (the extended Markdown syntax GitHub uses: tables, task lists, strikethrough, autolinks) are drawn on screen as well.
- **Preview**: changes show on screen as you type. Files linked by relative paths, such as images, are looked up next to the document.
- **Saving**: the file is kept byte for byte. The BOM (an encoding mark at the very start of a file), CRLF (Windows line endings) and whether there is a final newline all stay as they were, and if nothing changed the file is not written again.
- **Find & replace**: Ctrl+F searches the source, and **Replace All** rewrites every match at once.
- **AI**: the **AI Summarize**, **AI Polish**, **AI Format** and **AI Mind Map** buttons on the ribbon give the AI assistant a job straight away. **AI Polish** and **AI Format** apply only to the selection if you have selected text. With the crossed-out eye button at the right of the toolbar turned on (hovering it shows "Right-click a selection to hide it from the model."), you can right-click a selection to hide it from the AI (see the AI panel chapter).
- **Opening links**: while editing, Ctrl+click a link (⌘+click on a Mac) to open it in your browser. A plain click puts the cursor in the link text so you can edit it. In presentation mode (F5) a plain click opens the link.

## The toolbar

One row of buttons sits above the editor (hover a button to see what it does).

- **File & history**: Save, Save As, Undo, Redo, Find and Replace. Turn on the **AutoSave** switch on the right to save to disk every 30 seconds and whenever you move away from the window.
- **AI buttons**: **Open AI assistant** opens the AI panel. Next to it are the **AI Summarize / AI Polish / AI Format / AI Mind Map** buttons.
- **Paragraph style** (dropdown): switches between body text, Heading 1 to 6, Quote and Code block.
- **Inline formatting**: **bold**, _italic_, ~~strikethrough~~, highlight, `inline code`, link.
- **Lists**: bullet list, numbered list, task list.
- **Insert**: insert table, insert image, divider.
- **Properties**: inserts, or jumps to, the document properties block (YAML front matter) at the top of the file.
- **Outline**: shows the headings by level; click one to jump to it.
- **Document theme**: changes how the text looks on screen. Choose **Clean light**, **Clean dark**, **High-contrast dark**, **Blue book**, **Nordic blue** or **Newsprint**, or go back with **Default (follow the document theme)**. The chosen theme is used for every AI Markdown document, and the file content does not change. It cannot be chosen while source view is open.
- **Spelling**: turns spell checking on or off for this document.
- **Image host settings** (in the ribbon's **Advanced** menu): pasted and dropped pictures are first uploaded to your own storage. Choose S3-compatible (R2/OSS/COS/MinIO), SM.MS or GitHub; if the upload fails, a copy of the picture is saved next to the document.

Three things to try right away:

- **Heading**: put the cursor on the line ▸ open the paragraph style dropdown ▸ choose "Heading 1".
- **Table**: click **Insert table** ▸ drag to choose the number of rows and columns ▸ type into the cells. The table is drawn on screen right away.
- **Task list**: select a few lines ▸ click **Task list** ▸ in the source each line becomes `- [ ]`, and on screen it shows as a list with checkboxes.

## Indenting and the / menu

What is not on the toolbar is inserted with keys and the `/` menu.

- **Indent and outdent**: with the cursor in a list item, press Tab to move it one level in, as a sub-item. Press Shift+Tab to move it one level out.
- **/ menu**: type `/` at the start of a line or after a space and a list of things to insert appears. Typing more letters narrows the list, and choosing an item inserts it there. Body text, headings, lists, quotes, code blocks, tables, dividers and images can be inserted from here too.
- **Formula**: choose **Formula** in the / menu and a LaTeX (a way of writing formulas as text) input box opens. Type, for example, `E = mc^2`.
- **Diagram**: choose **Diagram** in the / menu and a Mermaid (a way of drawing flowcharts and the like from text) example goes in as a code block, drawn on screen as a picture. If the syntax is wrong, "Diagram syntax error" is shown. **Timing diagram** inserts an example signal waveform picture (WaveDrom format).
- **Footnote**: choose **Footnote** in the / menu and a footnote number goes in at the cursor, with a place for the footnote text at the end of the document. The cursor moves there, so you can type the note right away.

## Block handle

A unit such as a paragraph, heading or list is called a block. Hover at the left of a block and a handle and a **+** button appear.

- **Move**: drag the handle and drop the block somewhere else.
- **Menu**: click the handle for **Add block below**, **Duplicate**, **Move up**, **Move down** and **Delete**. **Duplicate** puts a copy of the block right below it.
- The **+** button (**Add block below**) adds an empty line below the block and opens the / menu.

## Ask AI and the edit queue

You can collect changes for several places and send them to the AI in one go.

1. Select the text to change. An **Ask AI** button appears beside the selection.
2. Click **Ask AI**. A small input box opens.
3. Type the change you want. Chips such as **Polish this passage**, **Make this passage more concise**, **Expand this passage** and **Fix grammar and typos** fill their text into the box.
4. **Send now** sends it to the AI right away. **Add to queue** (or Enter) keeps it in a list without sending.
5. Queue other places the same way. Queued requests gather in **Queued edits** above the message box of the AI panel, up to 10 of them.
6. Click **Send N edits**. All the edits are applied in one request.

- Click a row in the list to go to its place in the document. **Edit** changes the instruction, and **Discard** clears them all. A row whose target text was deleted shows "The target text was deleted".
- Selecting a table, code block, task list or picture shows chips that fit it. For example, code gets **Explain this code**, and a picture gets **Replace image**.

## Links between notes

You can point to another note with double square brackets, like `[[note name]]` (a wiki link). The ribbon's **Advanced** menu gathers the links between notes.

- **Backlinks**: shows, in a side pane, the other notes that link to the current document. Click an entry to open that note; **Refresh backlinks** reads the list again.
- **Graph view**: draws how the notes link to each other as dots and lines. The current document is shown in the accent color. Click a dot to open that note, drag a dot to move it, drag the background to move the view, and use the mouse wheel to zoom. Press Esc to close it.
- Both look in the folder set as **Save Location** in Settings. With too many notes, the graph shows only the first part. Both only read files and never change them.

## Exporting

These are in the File menu. All of them run on this PC and ask where to save each time.

- **Export as Word…** and **Export as PDF…** make a real .docx or .pdf file.
- **Export as ODT…** makes an .odt (OpenDocument text) file through the same conversion as the Word export. If something changes or is dropped on the way, you see the list first and confirm.
- **Export as Images…** saves one PNG picture per page into a folder you choose.
- **Convert and open in Word** converts to .docx and opens it in an AI Docs tab inside this app. It is not sent to the cloud, and the converted copy sits in a temporary folder that is cleaned up after about a week.
- **Print…** (Ctrl+P) opens the print window. Look at the preview, choose the **Printer** and the number of **Copies**, and print. More settings are in the **System print dialog…**.

## Source view

The ribbon has a **Source** switch. Turn it on and the editing screen is replaced by the raw Markdown. It is exactly the text a save writes; nothing is tidied up for looks or changed quietly behind your back.

- **Edits are byte-faithful.** A save from source view produces the same bytes as a save from the editing screen. The BOM, CRLF and whether there is a final newline all stay as they were.
- **It is the same document.** Switch back and forth freely. The source is the editor's own text, not a copy that has to be merged later.
- **The formatting buttons cannot be used while source view is open**, because most of them insert things that only mean something on the formatted screen. They come back when you close source view.
- **.txt and .json** files open in source view from the start. There is no formatting to show, so the source is the document.
