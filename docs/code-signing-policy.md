# Code signing policy

Hanpan's Windows releases are signed with [Microsoft Azure Artifact Signing](https://learn.microsoft.com/azure/artifact-signing/) (formerly Trusted Signing). The publisher shown by Windows is **TEN AI Co., Ltd.**, the legal name Microsoft validated for the certificate.

Status: signing starts with the first release built after this policy (December 2026). Releases up to and including v0.23.3 are not signed. Every signed release from then on is signed the same way.

## What is signed

- The Windows installer `Hanpan-Setup-<version>.exe` and the program files it installs that this project builds from this repository (`Hanpan.exe` and the helper programs under `resources\`).
- Only files built by the [Windows build workflow](../.github/workflows/windows-build.yml) on GitHub-hosted runners, from a commit on `main` of [tenai-co/hanpan](https://github.com/tenai-co/hanpan). Files built on a developer's PC are never signed.
- Third-party open-source files bundled in the installer (for example libraries, DLLs and fonts) keep their own publishers' signatures, or stay unsigned when their projects publish none. The exception is a program (`.exe`) the packaging tool places inside the app, such as the installer's elevation helper `elevate.exe`: it is signed with Hanpan's signature as part of the package. Third-party files are listed with their licenses in [NOTICE](../NOTICE).

A signed build runs only when the workflow is started by hand on `main`. By policy the approver below starts each release build; GitHub itself lets anyone with write access to the repository start the workflow, so write access is limited to the committers listed below. The workflow signs in to Azure with GitHub's OpenID Connect token, which the signing identity trusts only for `main` of this repository; no signing key is stored in the repository (an optional fallback login secret, if the owner sets one, is kept only as an encrypted GitHub secret; while it is set, the `main`-only rule rests on the workflow's own check rather than on Azure, so it is meant for emergencies only), and the certificate's private key never leaves Microsoft's service. The workflow checks that every signed file carries a valid, timestamped signature of TEN AI Co., Ltd. before the release files are kept.

Signed releases accept updates only when the new installer is signed by the same publisher, so an update from anywhere else is refused.

## Team roles

| Role                     | Who                                                                                                  | What they may do                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Committers and reviewers | [grapevine26](https://github.com/grapevine26), [leehun0720-hash](https://github.com/leehun0720-hash) | Change the source code. Changes from anyone else (pull requests) are reviewed by a committer before they are merged. |
| Approvers                | [grapevine26](https://github.com/grapevine26)                                                        | Start each signed release build.                                                                                     |

All team members use multi-factor authentication for GitHub and Microsoft Azure.

## Privacy

Hanpan has no server of its own and sends no usage statistics. Data leaves the PC only in the cases listed in the [privacy policy](../PRIVACY.md): AI requests the user starts go to the AI service the user connected; update checks go to GitHub; the Home screen's Trend Radar card fetches a public forecast from trend.tenai.kr, which stops when the card is removed. The installer shows the same list ("Information sent") before installing.

## Changes the installer makes to Windows

The installer adds Hanpan's command-line tool to the user's `PATH`, offers Hanpan in Explorer's "Open with" for the document types it opens, and adds Word, Excel and PowerPoint documents to Explorer's "New" menu. Uninstalling removes all of these.
