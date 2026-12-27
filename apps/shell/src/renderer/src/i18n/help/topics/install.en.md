# Installing GenOffice

Get the latest version for Windows and Mac from the [Hanpan website](https://hanpan.tenai.kr/). The Linux files, older versions and test versions are on the [Releases page](https://github.com/tenai-co/hanpan/releases) on GitHub (where the files of every version are posted). The operating system Hanpan is released for is Windows. Versions for Mac (Apple Silicon and Intel) and Linux are posted alongside as betas. The betas are not checked by the maker directly; they are checked through users' reports.

## Pick the file for your machine

| Platform                          | Requirements                          | File                            |
| --------------------------------- | ------------------------------------- | ------------------------------- |
| **Windows**                       | Windows 10 or later, 64-bit Intel/AMD | `GenOffice-Setup-<version>.exe` |
| **Mac, Apple Silicon** (beta)     | macOS 12 or later, M1 chip or newer   | `GenOffice-<version>-arm64.dmg` |
| **Mac, Intel** (beta)             | macOS 12 or later, Intel processor    | `GenOffice-<version>-x64.dmg`   |
| **Linux** (beta)                  | 64-bit x86_64                         | `GenOffice-<version>.AppImage`  |
| **Linux, Ubuntu / Debian** (beta) | 64-bit x86_64                         | `hanpan_<version>_amd64.deb`    |
| **Linux, Fedora / RHEL** (beta)   | 64-bit x86_64                         | `hanpan-<version>.x86_64.rpm`   |

To see which Mac you have, open the Apple menu ▸ **About This Mac** and look at the "Chip" (Apple M…) or "Processor" (Intel …) line. Older versions stay on the Releases page.

## On Windows

1. Press **Download for Windows** on the [Hanpan website](https://hanpan.tenai.kr/).
2. Run it. While few people have downloaded a new version yet, Windows may first show a blue "Windows protected your PC" window. Choose **More info**, check that the publisher is **TEN AI Co., Ltd.**, then choose **Run anyway**. The exact wording depends on your Windows version.
3. Follow the installer to the end.

It puts GenOffice in the Start menu and registers `.docx`, `.xlsx`, `.pptx`, `.pdf` and similar files, so double-clicking a file opens it in GenOffice. At its first start the Windows version makes a **security key**, the key file that opens the app (see [Settings, language, theme and MCP integrations](help://settings-integrations)).

Only run an installer you downloaded from the website or the Releases page above.

## On a Mac (beta)

The Mac version has no Apple developer signature, so macOS warns that it cannot verify the app the first time you open it. Allow it once as follows.

1. Download the `.dmg` file for your Mac and open it.
2. Drag the app icon onto the **Applications** folder.
3. Open the app from the Applications folder. When the warning appears, press **Done**.
4. Open **System Settings ▸ Privacy & Security**.
5. Near the bottom, next to the line saying the app was blocked, press **Open Anyway** and enter your Mac password.
6. In the window that appears again, press **Open**. From then on it opens without a warning.

If you see "is damaged and can't be opened", do not move it to the Trash. Run the line below in Terminal to remove the mark macOS puts on files downloaded from the internet, then open the app again.

```sh
xattr -dr com.apple.quarantine /Applications/GenOffice.app
```

The Mac version differs from the Windows one. **It does not update itself.** When a new version comes out it only tells you, so download the new `.dmg` and install it over the old one. It has no security key either.

## On Linux (beta)

- **AppImage**: a single file you run directly. After downloading it, make it executable (`chmod +x GenOffice-<version>.AppImage`) and run it.
- **deb** (Ubuntu and Debian family): run `sudo apt install ./hanpan_<version>_amd64.deb` in a terminal.
- **rpm** (Fedora, RHEL and openSUSE family): run `sudo dnf install ./hanpan-<version>.x86_64.rpm` in a terminal.

On Linux **only the AppImage updates itself.** If you installed the deb or rpm, the app does not look for new versions on its own. **Menu (☰) ▸ Check for Updates…** points you to the download page; get the new file there and install it again. The Linux version has no security key either.

## Updates

- GenOffice looks for a newer version on its website (`hanpan.tenai.kr`), so it can also update in workplaces that block GitHub. When one is published, the **A new version is available** window appears, and **Settings ▸ About** shows **Update available**. In Settings, press **Update to …**, wait for the download, then press **Restart & install**. On Windows an installer window shows the progress; when it finishes, GenOffice opens again with the documents you had open. The update installs only when you press that button, never when you simply close the app.
- The Mac version and the Linux deb and rpm installs cannot install an update themselves. The Mac version tells you when a new version is out and points you to the download page. The deb and rpm installs point you to the download page when you check for updates.
- To check right away, press **Menu (☰) ▸ Check for Updates…** at the left of the tab strip. On a Mac it is **Help ▸ Check for Updates…** in the menu bar.
- When an automatic check fails (for example, no network), nothing pops up and the app keeps working. When you check from the menu, a failure shows a warning, and if there is nothing new you see an "up to date" message.
- **Update Channel** is also under **Settings ▸ About**: choose **Stable** or **Beta**. Changing it checks for an update on the new channel at once. Switching from Beta back to Stable does not reinstall an older Stable version over the Beta you have.
- Before installing an update, the app checks that the downloaded file matches the checksum published with it. On Windows it also checks that the file is signed by **TEN AI Co., Ltd.** and does not install it otherwise.
- If **Restart & install** closes the app but the new version is not installed, the next start says so and offers the update again. This time the installer opens in its own window, so you can follow the progress and answer an administrator prompt. If that does not work either, the update window points you to the download page; installing from the file you get there keeps your settings and documents. What the updater did is written to `update-log.txt` in the app's data folder (type `%APPDATA%\GenOffice` into the File Explorer address bar to open that folder). Attach that file when you report the problem.

## The version you are running

**Settings ▸ About** shows the version you are running, the update channel it follows and where the project lives. It also names the open-source project this app is based on.

## The command line comes with it

Every install includes an `ieumoffice` command. It runs on the same document engines as the window, so the window and the command never disagree about a file. Run `ieumoffice install-cli` in a terminal to put it on your `PATH` (the list of folders where commands are looked up) so it works anywhere. See [Command line and agents](help://cli) for what it can do.
