# Settings, language, theme and MCP integrations

## Opening settings

The row at the bottom left of Home opens the settings panel (it reads Connect AI until an AI is connected). The list on the left splits it into six sections: Account, AI, Skills, General, Integrations and About.

**Account** shows whether Claude, ChatGPT and Codex are connected right now, and **Manage connections** takes you to the AI section. AI settings have their own articles: see [Subscription connection](help://subscription) and [AI models and settings](help://ai-models). The **Skills** section is covered in [Skills](help://skills).

## Language

- Under Settings ▸ General ▸ **Language** you can pick one of **21 UI languages**: English, Simplified Chinese, Japanese, Korean, French, German, Spanish, Thai, Indonesian, Russian, Arabic, Portuguese, Italian, Polish, Czech, Dutch, Malay, Hebrew, Hindi, Traditional Chinese, Vietnamese.
- The change applies at once and stays after you restart the app. The menu bar at the top of the window is rebuilt in that language too.

## Theme

**Theme** has three choices: Light, Dark and Follow System. With Follow System the app follows the light or dark setting of Windows, and the editors change with it without flashing. Below it, **Document page theme** decides separately whether the paper part of a document follows the app theme (Follow app theme).

## General

- **Show the first-run guide again**: click **Show**. The settings panel closes and the guide you saw when you first started the app appears again.
- **Korean document features**: one switch that turns HWP documents, the official-letter tools, Hanpan templates, AI Design (the design board) and Gongu on or off together. When it is off, AI HWP, Hanpan templates and AI Design disappear from Home, the Hanpan tools button disappears from the editors, and the Gongu card disappears from Settings ▸ Integrations. The Gongu search inside picture insertion in AI Docs, AI Slides and AI HWP, and AI Design in the tab bar's **+** menu, stay. It starts on when the UI language is Korean and off in every other language. Hanpan templates, AI Design and Gongu are explained in [Getting started with Hanpan](help://hanpan).
- Set the **AI sidebar position** (left or right), the **AI panel text size** and **Spell check in AI chat**. **User name** is shown as the author of comments and tracked changes in AI Docs, AI Sheets and AI Slides. Leave it blank to use your computer account name.
- **AI panel**: choose how the AI panel starts when you open a document: **Off**, **Collapsed** or **Last state**.
- Turn on **Auto-save all documents** and AutoSave is on by default in every editor. You can still switch it off for a single window.
- **Save Location** and its **Change** button set the default folder for new documents. **Default app for Office documents** lets .docx / .xlsx / .pptx files open in GenOffice when you double-click them (see "Default app bindings" below).
- **Quick Look Preview (Spacebar)**: select a file in a GenOffice file list and press Space to preview its contents without opening a tab. There is nothing to turn on for this.
- On Windows two more switches sit below it. With **Preview files with Spacebar in Windows File Explorer & Desktop** on, selecting a file in File Explorer or on the desktop and pressing Space pops up the preview window too. With **Keep running in system tray when window closes** on, the app waits in the notification area at the bottom right of the screen (the system tray) after you close the main window, so the Explorer preview works at once. Both switches start off, and the second one works only when the first is on.
- **Saved AI results**: pages read by AI in AI PDF, and translations made in AI PDF and EPUB, stay on this PC until you delete them. The space they use is shown here. **Delete all** asks once more, and deletes everything when you confirm. Getting the results back means using AI again.

GenOffice does not collect or send usage statistics, so there is no switch for them either.

## Security key

On Windows, Hanpan makes a **security key** the first time it starts. The app opens only with the key, and the API keys you put in the app (keys you pay a provider with directly) are locked with it too. The key can be on a USB stick (recommended) or on this PC. The **Security key** card at the bottom of Settings ▸ General shows only while a security key is in use.

- The top of the card says where the key is (**On a USB stick** or **On this PC**), the day it was made and, for a stick, how many sticks are registered.
- With the key on a stick, plug in another stick, pick it in the list and click **Make a spare stick**. The same key goes onto that stick, so if you lose one stick the other still opens the app.
- With the key on this PC, plug in a stick, pick it and click **Move to a USB stick**.
- With the key on a stick, **Move to this PC** first warns that anyone else using this PC can then use the app and your API keys. Tick the box and click **Move to this PC** again to move it.
- **Make a new key** first shows what changes. Your documents, app settings and Claude and ChatGPT subscription sign-ins stay as they are. The API keys in the app are deleted, so you must enter them again, and the old stick no longer works. Tick the box and click **Make a new key**: the app restarts and you make the new key on the first-run screen.

## AI ▸ Advanced

Closed until you open it; most people never need it. Open it and two settings that belong to neither tab come first, then the **AI Model** and **AI Media & Search** tabs. The **AI Model** tab holds API keys for chat and servers you run yourself. On the **AI Media & Search** tab you pick the provider for each capability. A provider's key and base URL are entered once and shared by every capability:

- **Let automatic requests use a subscription** is **off by default**. It decides whether a request from the command line or from a connected coding agent may use your Claude or Codex subscription. Turning it on shows a warning first. See [Connecting a coding agent](help://mcp).
- **Web documents**: where you put the token (an access string) the AI uses to read documents and skill links in private GitHub repositories. Public pages can be read without it. Paste a read-only token and click **Save token**. The token is saved in this PC's settings file, and **Clear** removes it.
- **Let AI use internet tools**, at the top of the **AI Media & Search** tab, starts on. It covers web search, reading web pages, fetching pictures by address, and making and analyzing images all at once. Turn it off and the editors' AI works without these tools. Even with it on, an address that has not appeared in the conversation is asked about before it is fetched. The AI conversation itself works the same whatever this switch says.
- **Web search**, **Image generation**, **Image analysis** and **Video analysis** each take their own provider, model, key and base URL.
- **Local file search** runs only on this PC. Below it, **Re-rank search results with AI (sent online)** is **off by default**. Turn it on and the excerpts of the top 20 file search results (up to 1,200 characters of each document, plus the file and folder names) go to what you pick under **Re-ranking server address** (Jev via OpenRouter or TypeSafe, Perplexity, Liquid AI d1, Cloudflare, a local engine, or a custom URL) to be put back in order of relevance. With it off, nothing leaves this PC.

## Integrations

Settings ▸ **Integrations** holds the cards that connect other services, in this order from the top.

- **Google Drive**: connect and disconnect Drive, and decide whether the AI may find and read files in it. See [Google Drive](help://google-drive).
- **Gongu pictures**: the card for the **Service key** used to find out-of-copyright pictures in Gongu, the Korea Copyright Commission's library of free works. It shows only while **Korean document features** is on. The app ships no key, so you get your own. Sign in to the Public Data Portal (data.go.kr) and apply to use "한국저작권위원회_공유(만료)저작물 서비스" (the Gongu expired-works service): the key is issued free of charge right away and allows up to 1,000 searches a day. Paste the key and click **Save**; **Check** runs one short search with the key and tells you whether it works. **Clear** removes the key. When you check or search, only your search words and the key go to the Public Data Portal, never document content. The key stays on this PC.
- **For developers: use Hanpan from AI coding tools (Claude Code, Codex…)**: the item that connects coding agents. See "MCP integration" below.

## About

- **Version**: the version you are using. When a new version exists, an **Update available** row with an update button appears below it.
- **Update Channel**: choose Stable or Beta. A change applies at once and checks for an update. Switching back to Stable after installing a Beta does not downgrade the installed Beta to Stable.
- **Check for updates automatically**: starts on. When off, the app no longer checks for new versions at launch or while you work. You can still check yourself with **Check for Updates…** in the menu (☰).
- **Made by** (TenAI, tenai.kr) is shown. When the UI language is Vietnamese, **Partner** is shown too.
- **Open Source**: the project's GitHub address; **View on GitHub** opens it in your browser.
- **Send feedback**: **Write email** opens your mail app so you can send feedback. Only the version and the operating system go into the mail, never document content.
- **License and disclaimer**: **View** shows again the license and disclaimer you agreed to when installing.
- **Open-source licenses**: **View** shows the license and copyright notices of the software and fonts that ship with the app.
- **Trademark and copyright contact**: the email address for infringement reports and licensing questions. **Write an email** starts a mail to that address.
- At the bottom are the open-source project this app is based on, rhwp (which the HWP/HWPX editor is built on), the trademark notice, and a disclaimer that AI-generated content can be wrong.

## Default app bindings

Under Settings ▸ General ▸ **Default app for Office documents** you can have .docx / .xlsx / .pptx files (including .xls and .xlsm) open in GenOffice. On Windows the app cannot change the default app itself, so the **Open system settings** button opens the Windows default-apps page. Choose it there yourself.

## Third-party notices and updates

- Help ▸ **Third-Party Notices** (also in Settings ▸ About): shows the license and copyright notices of every program and font that ships with the app.
- Menu (☰) ▸ **Check for Updates…** (Help ▸ Check for Updates… on a Mac): checks once, right now, for a new version. If there is one, you are asked to install it.

## MCP integration (for advanced users / AI clients)

The place to connect GenOffice to a coding agent is the **For developers: use Hanpan from AI coding tools (Claude Code, Codex…)** item in Settings ▸ **Integrations**. It starts closed, so click it to open it. A separate article, "Connecting a coding agent", covers this topic alone. In short: pick a route (CLI or MCP), follow that part's steps, then start a new chat in your assistant and ask.

Under **Local HTTP server** the app can run the server itself instead of leaving it to the assistant (the **Connect other AI programs (MCP server)** switch and the **Port** field). For now it supports AI Docs documents only, and GenOffice must stay open. Open **Advanced: other endpoints and log** to see the health-check address and the log file too. The server accepts connections only from this PC (localhost).

## Command-line cheat sheet

| Command             | What it does               |
| ------------------- | -------------------------- |
| `ieumoffice <file>` | open a file                |
| `ieumoffice mcp`    | start the local MCP server |
| `ieumoffice --help` | every command and flag     |
