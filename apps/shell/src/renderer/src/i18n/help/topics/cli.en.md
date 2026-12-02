# Command line and agents

Installing GenOffice also installs a command called `ieumoffice`. The command runs on exactly the same engines as the app window: the part that reads files, the part that writes them and the part that draws them on screen are all the same. So a file the app saves and a file the command writes are identical, and a check the app's AI panel passes is a check the command passes too.

```sh
ieumoffice --help          # every command
ieumoffice guide slides    # the op reference, for writing your own
```

`ieumoffice --help` shows everything on one screen. Each command has a one-line description of what it does, followed by the options every command takes and the exit codes (the result numbers a command returns when it ends).

## Getting the command

The command lives inside the app. To call it by name from a terminal, run `ieumoffice install-cli` once. On Windows this adds the folder that holds the command to your user `PATH` (the list of folders a terminal looks in for commands). Terminals you open after that find the command. Whether your current terminal finds the command, and if not which line to run, is shown under **Advanced: ieumoffice command line** inside the developer item in **Settings ▸ Integrations**.

Coding agents do not need this step. The app writes where the command is to `~/.ieumoffice/launcher`, and agents find the command there.

## The commands worth knowing

| Command           | What it does                                                                                                                                                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`            | Opens a document in the app. If the app is not running, starts it.                                                                                                                                                                                                                                                                                            |
| `selection`       | While the app is running, tells you what the user has selected in that file right now. Use it to find out where "this one" or "here" is. Depending on the editor the file is open in, it returns a paragraph range, a sheet cell range, slide elements or a page.                                                                                             |
| `convert`         | Converts between file formats with the app's own engines.                                                                                                                                                                                                                                                                                                     |
| `create`          | Creates a new document from organized content (structured data).                                                                                                                                                                                                                                                                                              |
| `render`          | Exports one PNG picture per page, exactly as the app draws it on screen.                                                                                                                                                                                                                                                                                      |
| `pdf`             | Reads a PDF page by page without starting the app (`pdf read`). By default it reads the text stored in the PDF; with `--structured` it gives text organized by the document's structure (headings, paragraphs, tables). `pdf images` exports the PDF's pictures into a folder, and `pdf status` tells you what the Saved AI results store holds for that PDF. |
| `pdf ai-read`     | Reads the pages you name (for example `--pages 1-5,8`) with the AI set up in the app and keeps the results in the Saved AI results store. Without `--yes` it only estimates how many requests would go out and sends nothing. A route billed per request is used only with `--allow-paid`.                                                                    |
| `pdf translate`   | Translates a PDF into the language given by `--to` and writes PDF, Markdown or EPUB files (`--format`). `--bilingual` keeps the original and the translation together. If it stops partway, the same command continues from there; `--restart` starts over. The `--yes` and `--allow-paid` rules are the same as for `pdf ai-read`.                           |
| `epub`            | `epub translate` translates an EPUB book into a translated book or a bilingual one with the original and the translation side by side (`--kind translated,bilingual`). The `--yes` and `--allow-paid` rules are the same as for PDF translation. `epub status` tells you which of that book's translations are in the Saved AI results store.                 |
| `hwp`             | Reads a Hangul document (HWP / HWPX) without starting the app (`hwp read`), or edits it with the same ops the app's AI uses (`hwp apply`). The edited file is saved in its own format.                                                                                                                                                                        |
| `read-url`        | Reads the text of a web page from the command line, such as an article, a document or a link written in a skill. It prints the text; a long text continues with `--offset`.                                                                                                                                                                                   |
| `info`            | Shows a summary of a document's basic information (metadata) and structure.                                                                                                                                                                                                                                                                                   |
| `search`          | Searches the web or images. It uses the free search by default, or the search provider whose key you selected in the app.                                                                                                                                                                                                                                     |
| `image` / `media` | Generates an image, or describes an image, video or audio file and lets you ask questions about it.                                                                                                                                                                                                                                                           |
| `merge`           | Fills the `{{key}}` placeholders in a `.docx`, `.pptx` or `.xlsx` template with real values.                                                                                                                                                                                                                                                                  |
| `capabilities`    | Tells you which AI features (search, image generation, image and video analysis) can be used on this PC, and by which route each is handled.                                                                                                                                                                                                                  |
| `guide`           | The op (edit unit) reference and design guides. They are generated from the very definitions that check real edits, so they cannot drift from what `apply` accepts. With `--json` each op's input format (schema) comes too.                                                                                                                                  |
| `install-cli`     | Puts `ieumoffice` on the `PATH` so you can call it by name from a terminal.                                                                                                                                                                                                                                                                                   |
| `skill`           | Lists the coding agents found on this PC and installs or updates the GenOffice skill in them.                                                                                                                                                                                                                                                                 |
| `mcp`             | Serves every command as a Model Context Protocol (MCP, a common way for AI programs to call outside tools) tool. See **Connecting a coding agent**.                                                                                                                                                                                                           |

## Editing: AI Docs, AI Sheets and AI Slides files

`ieumoffice docs` (Word files), `ieumoffice sheet` (Excel files) and `ieumoffice slides` (PowerPoint files) take a sub-command first: `read`, `apply` and `check`, and for PowerPoint also `audit`, `render` and `replace`. All of them read and change the file along the same path the app uses when it saves. The three commands share one vocabulary: an **op** is one edit, and a **spec** is a list of ops in order.

```sh
ieumoffice sheet read report.xlsx
ieumoffice slides apply deck.pptx --ops ops.json --dry-run
ieumoffice docs apply brief.docx --ops ops.json
```

With `--dry-run` the command only reports what the batch would do and writes nothing to the file. It is the easy way to check a spec before you really apply it. The app's AI panel works with exactly these ops, so anything you can ask the AI to do you can also script.

## Search, image and media commands

`search`, `image` and `media` use exactly what is set in the app under Settings ▸ AI ▸ Advanced.

- `search` always works. It uses the free search by default, or the search provider whose key you selected.
- `image` needs an image provider key. In this version a subscription does not generate images.
- `media` on a picture uses a key provider when one is set up. It uses your Claude or Codex subscription only if you have allowed that, and that is **off by default**. [Connecting a coding agent](help://mcp) explains the switch and its limits.
- `media` on video or audio needs a key provider that supports video.

`ieumoffice capabilities --json` tells you all of this without calling any AI. Its `detail` holds the following.

| Field                                                                            | What it says                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`, `image_search`, `image_generation`, `image_analysis`, `video_analysis` | For each feature: `available` (whether it can be used), `via` (who handles it) and `route` (one of `free`, `key` or `subscription`). A pay-as-you-go login adds `metered: true`, and an unavailable feature adds `message`, the text the command itself answers with. |
| `media_analysis`                                                                 | A value kept for older scripts. It equals `image_analysis`, or `video_analysis` when only video works.                                                                                                                                                                |
| `automatic_calls`                                                                | `subscription_enabled` (whether subscription use is allowed) and, while it is allowed, `used`, the number of automatic requests handled in the last hour (for information only). `limit` and `remaining` are always `null`.                                           |
| `app`                                                                            | `available`: whether the app is installed where the command can start it.                                                                                                                                                                                             |
| `settings_path`                                                                  | Where the settings file read for this answer is.                                                                                                                                                                                                                      |

When `image` or `media` cannot run, the command ends with exit code 4 and `error: "app_unavailable"`, and the reason is in `detail.errorCode`. `unavailable` means nothing is set up for that feature, so trying again will not help. `rate-limit` (too many requests) comes with `detail.resetsAt`, the time (in milliseconds) after which you may ask again.

## What it keeps on this PC

Both files are in the `.ieumoffice` folder inside your user folder.

- `~/.ieumoffice/launcher` records where the app's command is. Coding agents find the command through this file even when it is not on your `PATH`.
- `~/.ieumoffice/cli-audit.jsonl` gets one line (the command, its arguments and the result) every time a command runs, so you can check later what an agent did.

## Model Context Protocol

`ieumoffice mcp` serves every command as an MCP tool, and `ieumoffice mcp install <agent|all>` registers that server in a coding agent's own settings. See **Connecting a coding agent** for details.

## What the command does not do

The command only reads and writes files. It is not the app itself: it has no window, and the app's update dialog does not appear. Work that needs the window, such as the AI panel or checking a drawn slide by eye, may need you to open the file in the app. Even so, `ieumoffice render` gives you page pictures without a window, and `ieumoffice slides` checks a PowerPoint file's layout on its own.
