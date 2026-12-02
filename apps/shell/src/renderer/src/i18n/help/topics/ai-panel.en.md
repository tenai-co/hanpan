# The AI assistant panel

You can open the AI panel in any editor. Select what to change, write what to do, and watch the AI write its answer as it goes.

## Opening and using it

- The panel needs a connected AI. With none connected, it shows connection cards instead of an error. See [Subscription connection](help://subscription).
- Where to open it: the **AI Assistant** button in each editor's ribbon, the **Ask AI** button that appears next to a selection, and the AI items in the right-click menu (Translate and so on).
- Write the task in everyday words in the input box (for example: rewrite this part / turn this column into percentages / lay out this page again) and press Enter.
- The answer appears **as it is written**. When the AI needs to read or change the document, it does that itself and keeps going until it is done.
- **Stop**: you can stop the current answer at any time (Esc).
- **Queue**: if you press Enter while an answer is still coming, your message does not go right away but joins a queue. A strip above the input box shows how many are waiting; open the strip to edit, delete, reorder, pause or clear them. When the current answer ends, the next message is sent by itself. Esc still stops the current answer.

## Which AI answers

- The model list at the bottom of the panel shows the AI in use, and you can switch to another AI there. Subscriptions come first, then the key-based providers you have set up.
- Once you have used 80% or more of a subscription limit, a line such as "85% used · resets at 3:00 PM" appears in the panel.
- If a request stops because the limit is used up or the login has expired, the panel tells you why and does not switch to another AI by itself. If another subscription is connected, a **Continue with …** button lets you carry on.

## What it can do

- **AI Docs**: rewrite, expand, translate, summarise, insert tables and pictures, and tidy formatting. Before every edit it first takes a snapshot (a copy of the document at that moment).
- **AI Sheets**: write formulas, fill in data, change many cells at once, change formatting, insert charts and pictures, check the sheet for errors and analyse data.
- **AI Slides**: build a whole deck, fix layouts and rewrite text.
- **AI PDF**: besides answering questions about and summarising selected text or pages, it highlights and adds comments, edits and adds text, inserts and replaces pictures, splits, merges and extracts pages, adds watermarks and headers/footers, and translates the whole document.
- **AI Markdown / AI HTML**: besides rewriting, expanding and translating, it writes a document or web page from scratch and inserts pictures.
- **Home ▸ Ask AI**: finds answers in your starred files and cites them. This knowledge-base screen is described separately in the Home chapter, and the AI Docs panel has the same skill.

## Attaching open documents

In the AI panel of AI Docs, AI Sheets, AI Slides, AI HWP, AI HTML, Mind map, AI Drawing, AI Photo, AI Illustration and EPUB, you can attach other documents you have open in GenOffice, or opened recently, as material. An attached document is handled exactly like a file picked from your PC.

- **`@` in the input box**: type `@` at the start of the input box or after a space and a list of documents opens. If the window is split, the document in the other pane comes first, then open documents and recent documents; the document you are in is left out. Narrow the list with a few letters of the name (spaces are fine) and pick with Enter or a click: `@document name` goes into the input box and that document is attached. **Find more…** at the bottom opens the document picker described below.
- **Attach from GenOffice documents**: this button next to the attach button opens the same list in a window, where you can tick several documents and attach them at once.
- Documents with unsaved changes, and new documents that were never saved, appear dimmed and cannot be picked. Save them and pick again. The AI reads the saved file.
- When you attach documents that share a name but sit in different folders, the name of the folder directly above is added, as in `@plan.docx(Term 2)`, and that folder name is also given to the AI.
- AI PDF and AI Markdown do not have this attachment feature yet, so neither way works there.

## Rollback and safety

- The AI Docs panel has a **Snapshots** list. Each AI edit adds one snapshot, and you can roll back to any of them. A rollback can itself be undone with Ctrl+Z. Snapshots survive closing and reopening the document.
- AI edits go through the same path as edits you make by hand. So they can be undone, and saving still goes through your save confirmation. Nothing skips the save confirmation.

## Hiding a selection from the AI

- In AI Docs, AI Slides, AI HTML and AI Markdown you can hide a selection so the AI cannot see it. Right-click ▸ **Hide the selection from AI**, name the placeholder, and the AI reads only `{{name}}`. (AI Markdown first turns this on with the eye-off button on its ribbon; AI HTML uses it in the source panel.) The AI Docs panel also shows this note before a conversation starts.
- The file still holds the original text. Saving, export and printing are not affected, and the hiding mark stays after reopening. The same menu item removes it (AI Docs and AI Markdown have a separate **Show the selection to AI again** item).
- In AI Docs, if the hidden text is copied exactly elsewhere in the document (a table of contents, a field that points to another place), the AI sees that place as `{{name}}` too. If the hidden text is very short, other places that use the same characters may be hidden as well. A copy in different letter case or only part of the hidden text, and text already sent to the AI before you hid it, are not hidden.
- In AI HTML you can hide text inside elements, attribute values and strings inside scripts. The web page you see on screen does not change at all.
- In AI Slides you can also hide whole picture, video and audio objects. A slide with hidden content is not sent to the AI as a screenshot, so the automatic layout check skips that slide and tells you it did.
- This applies to the AI inside the app, and to MCP (the way other AI programs use this app) when it reads a document open in the app. The terminal command, MCP tools that read a file from disk and export without a window read the file directly, so they still see the hidden text.

## Privacy

- Your instructions and the relevant document content go to **the AI you are using**: to Anthropic or OpenAI under your own account when you use a subscription, to the provider whose key you entered, or to the server you added if you added an AI server on your PC or at your company. With no AI connected, nothing is sent.
- Whether content sent through a subscription is used to train AI depends on your own account settings at that company.
- Files on your PC are not uploaded anywhere else. API keys (access keys issued by a provider) are stored in the app's settings file on this computer (on Windows, encrypted with your Windows account) and travel only with the requests you send.
