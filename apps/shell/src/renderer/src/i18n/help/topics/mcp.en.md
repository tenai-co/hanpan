# Connecting a coding agent

GenOffice supports the Model Context Protocol (MCP, a common way for AI programs to call outside tools). So a coding agent such as Claude Code can read, write and render your documents with exactly the same engines the app uses. The agent does not guess at file formats: it gets each op's (edit unit's) input format (schema), made from the very definitions the app uses to check real edits.

## Registering it from the app

In **Settings ▸ Integrations**, open **For developers: use Hanpan from AI coding tools (Claude Code, Codex…)**. Inside, it is split into two parts, **CLI · command line + skill** and **MCP**. You can use either one, or both.

**The skill.** There is one row for each coding agent found on this PC (Claude Code, Codex, Cursor, Gemini CLI, Copilot CLI, OpenCode, Windsurf). Depending on its state, each row has an **Install**, **Update** or **Uninstall** button. Below them, open **My assistant is not listed** to find **Install into another folder…** and **Download skill (zip)**; **Advanced: ieumoffice command line** has **Copy path**. If your assistant is not in the list, point GenOffice at the folder that assistant reads `SKILL.md` from, or save the zip file and let the assistant install it. The skill and MCP can be set up side by side. The assistant uses one of the two, and either way the work is exactly the same.

**MCP.** Pick one of two ways. With **Started by the assistant (recommended)**, you add the settings shown on screen to the assistant program, and the assistant starts the server itself. With **Local HTTP server**, the app runs the server for you. Either way the assistant works through GenOffice, so you never have to type a command yourself.

## Registering it from the command line

You can do the same from a terminal. This is for advanced users, and for when an agent is installed somewhere the settings screen cannot find.

```sh
ieumoffice mcp install all
```

This command finds the coding agents on this PC and writes a stdio server entry (a server the agent starts itself) into each agent's settings file. The rest of the settings file is left as it is. The entry is named `ieumoffice`. To register it by hand in Claude Code, running `claude mcp add --transport stdio ieumoffice -- ieumoffice mcp` gives the same result.

```sh
ieumoffice mcp list             # where each agent stands
ieumoffice mcp install cursor    # register just one
ieumoffice mcp uninstall cursor  # remove the registration
```

If you installed an agent somewhere unusual, tell the command where with `--dir <path>`. `--force` overwrites an entry that is already there.

`ieumoffice mcp --help` shows every option the server takes on one screen: registering, removing, listing, serving over HTTP, and the two options that set the schema size.

## Running it without an assistant

If the assistant program is on another computer, open the server over HTTP.

```sh
ieumoffice mcp --http 8765 --token <secret>
```

`--host <addr>` changes which address it accepts connections on. Give the assistant program the same token.

Files can travel over HTTP too. `PUT /files/<name>` uploads one file, and every tool takes an `http(s)` address instead of a file path. Result files come back as download addresses and, when small enough, inside the response itself. Ops, specs and Markdown text are always sent inside the request.

## What the agent gets

Every command is offered as a tool. The ones worth a closer look:

- **`docs`, `sheet`, `slides`**: read and change Word, Excel and PowerPoint files along the same path the app uses when it saves. Edits are made one **op** at a time. A new slide deck is made with `deck_start`, `deck_page` and `deck_build`, in that order.
- **`render`**: exports one PNG picture per page, exactly as the app draws it on screen. So the agent can look at a slide instead of guessing what it looks like.
- **`pdf`**: reads the text stored in a PDF page by page, without starting the app.
- **`info`**: summarizes a document's basic information and structure. It is the best first and lightest call on a file the agent has not seen before.
- **`search`, `image`, `media`**: web and image search, image generation and media analysis, handled with what is set up in the app. So the agent does not need its own keys. The next section says what they may use.
- **`merge`**: fills a template file that has `{{key}}` placeholders.

## Search, images and media: what an agent may use

A request that comes in from the `ieumoffice` command or from an MCP assistant was not given by you on the app's screen. So GenOffice handles such requests more carefully.

- **Search** always works and is free by default. A search provider's key is used only if you selected one.
- **Making a picture** needs an image provider key. In this version a subscription does not generate images.
- **Describing a picture** uses a key provider when one is set up. Your Claude or Codex subscription is **not used until you allow it**.
- **Video and audio** need a key provider that supports video.

To let them use your subscription, turn on **Let automatic requests use a subscription** under Settings ▸ AI ▸ **Advanced**. A warning comes first: "There is no hourly limit, so a program can send as many requests as it likes, and they may carry the whole text of a document and images of its pages. Neither company recommends letting a program use your subscription automatically, and your account may be restricted." The switch goes on only after you click **Turn on anyway**.

Even with it on, the following still holds.

- Requests are handled one at a time. Other requests wait their turn.
- There is no hourly limit. Turns go request by request, not job by job, so a long PDF translation does not hold up other requests: they take turns. A switch you turned on after agreeing to the older warning has gone back to off. Read the new warning and turn it on again.
- A "pay-as-you-go login" you allowed with **Use anyway** does not count as a subscription here: it is treated exactly like a key. If you chose that login as the AI to use, picture descriptions go through it whatever this switch says, and every request is billed.

With the switch off and no key set up, the tool answers that the feature cannot be used and tells you where this setting is. An agent can check beforehand with the `capabilities` tool. See [Command line and agents](help://cli).

## Schemas, and a smaller budget

The `apply` and `create` tools describe the input format of their `ops`, `cells` and `data` parameters with a detailed schema for each op. The schema is made by `ieumoffice guide <domain> --json`. It is precise, and long for the same reason. An assistant that can read only a small amount at once (a small context window) can ask for a simple list format instead:

```sh
ieumoffice mcp --compact-schemas
GENOFFICE_MCP_COMPACT_SCHEMAS=1 ieumoffice mcp
```

## Why the skill

An agent that does not know the op vocabulary writes ops by guessing. The skill holds the op reference and the design guides. It is the same material `ieumoffice guide` prints, so the assistant writes ops by rules it has actually read. Install it from the settings screen described above, or with `ieumoffice skill` from a terminal.

## What it can reach in the app

The server does not handle only files on disk. While GenOffice is running, the agent can also work through the app window.

- **`open_in_genoffice`** opens a file in a tab and brings that tab to the front.
- **`open_documents`** lists every open document (document id, type, path, and whether it has unsaved changes). It then reads one document's current content, saves it in place, or closes it. Closing saves first, unless you ask it to discard.
- **The tools that handle content** take that id (or path) as their `document` argument. So an edit shows up right away in the tab you already have open, and the window switches to that tab.

Two things stay out of reach: the AI panel cannot be used, and the app's update dialog does not appear.

## The Local HTTP server panel

**Local HTTP server** gathers the settings for the app to run the server itself instead of leaving it to the assistant: the **Connect other AI programs (MCP server)** switch, the **Port** field, the **Running / Not running** indicator, **Background generation** (makes documents straight at a chosen location without opening the screen), and the **Client configuration example** you can copy. For now this route supports AI Docs documents only, and GenOffice must stay open. Open **Advanced: other endpoints and log** for two connection addresses (Streamable HTTP (recommended) and SSE for older programs), the **Health check** address, and the **Logging** switch that records server and tool activity to a file on this PC. You can **Open**, **Refresh** or **Clear** that log file right there. The server accepts connections only from this PC (localhost).
