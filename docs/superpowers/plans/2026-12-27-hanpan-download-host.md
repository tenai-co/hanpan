# 한판 내려받기·업데이트 주소 옮기기 구현 계획서

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** GitHub가 막힌 PC에서도 한판을 받고 업데이트할 수 있게 한다.

**Architecture:** 설치 파일은 Supabase 공개 버킷에 버전별로 올리고(덮어쓰기 없음), 업데이트 안내 파일은 `site/updates/`에 커밋한다. 앱과 홈페이지는 `hanpan.tenai.kr`만 보고, Vercel이 파일 요청을 Supabase로 넘긴다.

**Tech Stack:** Node 24 ESM 스크립트, `node --test`, GitHub Actions, Vercel(정적 파일·redirect·함수), electron-updater 6.8.9 generic provider, Vitest.

**Spec:** [2026-12-27-hanpan-download-host-design.md](../specs/2026-12-27-hanpan-download-host-design.md)

## Global Constraints

- 버킷 `hanpan-releases`, 개체 경로 `releases/<버전>/<파일 이름>`.
- 앱의 업데이트 주소 `https://hanpan.tenai.kr/updates/`, 파일 주소 `/dl/<버전>/<파일 이름>`, 받기 단추 `/download/{windows,mac-arm64,mac-x64}`.
- 올리는 계정은 넣기·읽기만. 비밀 값은 저장소 주인이 GitHub에 직접 넣고, 로그·커밋·채팅에 남기지 않는다.
- GitHub 릴리스에는 지금과 같은 파일을 계속 올린다.
- `publisherName` 서명 잠금과 SHA-512 확인을 바꾸지 않는다.
- 코드 내부 이름(`@genoffice/*`)은 그대로 둔다. 커밋은 영어 Conventional Commits.
- `updater.ts`에는 주소를 글자로 적지 않는다(기존 시험 `update-feed-config.test.ts`가 막는다). 상수로 가져온다.

## Review Focus

1. 같은 버전 올리기를 두 번 실행한다 → 이미 있는 파일은 내용을 비교해 통과하고, 다르면 멈춘다(작업 1).
2. 베타 사용자인데 정식판이 더 새것이다 → 정식판이 보인다(작업 2).
3. 두 버전 이상 건너뛴 사용자 → 건너뛴 버전들의 바뀐 내용만 보이고, 이미 쓰는 버전 것은 보이지 않는다(작업 5).
4. 받다가 끊긴 뒤 다시 받는다 → 주소가 넘어간 뒤에도 이어 받는다(작업 5).
5. 자바스크립트가 꺼졌거나 GitHub가 막힌 브라우저 → 받기 단추가 그대로 동작한다(작업 4).

## 사용자가 직접 할 일 (작업 3 전에)

1. Supabase(tenai.kr 프로젝트) → Storage → Settings에서 전체 파일 크기 한도(Global file size limit)를 1GB 이상으로 한다. 새 버킷 `hanpan-releases`를 만들고 **Public bucket을 켠다.** 버킷 한도도 1GB로 한다. 작은 시험 파일 하나를 올려 구청 PC에서 그 공개 주소가 열리는지 본다.
2. Authentication → Users에서 한판 전용 계정을 하나 만든다(Auto Confirm 켬).
3. 작업 1이 만든 SQL에 그 계정의 사용자 번호를 넣어 SQL Editor에서 실행한다.
4. GitHub `tenai-co/hanpan` → Settings → Secrets and variables → Actions에 넣는다.
   - Variables: `HANPAN_STORAGE_URL`(`https://<프로젝트>.supabase.co`), `HANPAN_STORAGE_KEY`(publishable key. Secret key는 넣지 않는다)
   - Secrets: `HANPAN_STORAGE_EMAIL`, `HANPAN_STORAGE_PASSWORD`

---

## 1단계: 홈페이지 내려받기 (0.23.6 파일로 바로 적용, PR 하나)

### Task 1: Supabase에 올리는 도구

**Files:**

- Create: `tools/hanpan-release/storage.mjs`, `tools/hanpan-release/upload-release.mjs`, `tools/hanpan-release/storage-policy.sql`
- Test: `tools/hanpan-release/storage.test.mjs`

**Interfaces:**

- Produces:
  - `releaseFiles(version: string) → { windows, macArm64, macX64, appImage, deb, rpm }` (파일 이름)
  - `objectPath(version, name) → string`, `publicUrl(base, version, name) → string`
  - `uploadObject({ cfg, file, path, fetchImpl }) → Promise<'uploaded' | 'same'>`
  - 명령 `node tools/hanpan-release/upload-release.mjs --version <버전> --dir <폴더>`

- [ ] **Step 1: 실패하는 시험을 쓴다.** 127.0.0.1의 가짜 저장소로 확인한다.
  - `releaseFiles('0.23.6')`이 `Hanpan-Setup-0.23.6.exe`, `Hanpan-0.23.6-arm64.dmg`, `Hanpan-0.23.6-x64.dmg`, `Hanpan-0.23.6.AppImage`, `hanpan_0.23.6_amd64.deb`, `hanpan-0.23.6.x86_64.rpm`을 준다.
  - `releaseFiles('../x')`는 던진다.
  - 13MB 파일이 6,291,456바이트 조각 셋으로 올라가고 받은 내용의 SHA-512가 같다.
  - 두 번째 조각에서 연결이 끊기면 `HEAD`로 자리를 받아 이어 올린다.
  - 409이고 공개 주소의 내용이 같으면 `'same'`, 다르면 `already exists with different content`로 던진다.
  - 다른 호스트의 `Location`은 따라가지 않고 던진다.
  - 오류 글에 비밀번호와 토큰이 없다.
- [ ] **Step 2:** `node --test tools/hanpan-release/storage.test.mjs` → FAIL(모듈 없음).
- [ ] **Step 3: 구현한다.** Supabase TUS(`/storage/v1/upload/resumable`, `x-upsert: false`), 로그인은 `/auth/v1/token?grant_type=password`. AI 보좌관의 `lib/storage-upload.mjs`가 같은 방식으로 운영에서 동작하므로 요청 순서와 헤더를 따른다. 상태 파일은 만들지 않는다. 연결 오류는 2·5·10초 뒤 다시 한다.
- [ ] **Step 4: `storage-policy.sql`을 쓴다.** `hanpan-releases`에 대해 `INSERT`와 `SELECT` 정책만, 조건은 `bucket_id`와 `(SELECT auth.uid()) = '<ACCOUNT_UID>'::uuid`. `UPDATE`·`DELETE` 정책은 만들지 않는다. 다른 버킷의 정책은 건드리지 않는다.
- [ ] **Step 5:** 같은 시험 → PASS. 커밋 `feat(release): upload release files to Supabase storage`.

### Task 2: 안내 파일 만드는 도구

**Files:**

- Create: `tools/hanpan-release/make-feed.mjs`
- Test: `tools/hanpan-release/make-feed.test.mjs`

**Interfaces:**

- Consumes: 작업 1의 `releaseFiles`, `publicUrl`.
- Produces:
  - `buildFeed({ yml: string, version, keep: string[], notes }) → string`
  - `buildFiles({ version, ymls, notes, previousBeta }) → Record<string, string>`
  - `site/updates/`의 `latest.yml`, `latest-mac.yml`, `latest-linux.yml`, `beta.yml`, `beta-mac.yml`, `beta-linux.yml`, `release.json`
  - `release.json` = `{ version, windows, macArm64, macX64 }` (뒤의 셋은 파일 이름)
  - 명령 `node tools/hanpan-release/make-feed.mjs --version <버전>`

- [ ] **Step 1: 실패하는 시험을 쓴다.** 0.23.6의 실제 `latest*.yml`을 고정 자료로 쓴다.
  - 파일 주소가 `/dl/0.23.6/Hanpan-Setup-0.23.6.exe`로 바뀌고 `version`, `sha512`, `size`, `releaseDate`는 같다.
  - Mac 안내 파일에는 dmg만 남고 zip은 빠진다.
  - `releaseNotes`는 `[{version, note}]`, 최신순, 최대 12개다.
  - 정식판 `0.23.7`은 `latest*`와 `beta*`를 모두 쓴다. 기존 베타가 `0.24.0-beta.1`이면 `beta*`를 그대로 둔다.
  - 베타 `0.24.0-beta.1`은 `beta*`만 쓰고 `latest*`와 `release.json`은 바꾸지 않는다.
  - 안내 파일의 버전이 인자와 다르면 던진다.
- [ ] **Step 2:** `node --test tools/hanpan-release/make-feed.test.mjs` → FAIL.
- [ ] **Step 3: 구현한다.** 안내 파일은 `gh release download`로, 본문 HTML은 `gh api`의 `Accept: application/vnd.github.html+json`(`body_html`)으로 받는다. 쓰기 전에 모든 파일 주소가 200이고 크기가 맞는지 보고, Windows 설치 파일은 끝까지 받아 `sha512`를 맞춘다. 틀리면 아무 파일도 쓰지 않는다.
- [ ] **Step 4:** 같은 시험 → PASS. 커밋 `feat(release): generate the update feed served by the site`.

### Task 3: 올리기 작업(Actions)

**Files:**

- Create: `.github/workflows/publish-storage.yml`
- Modify: `.github/workflows/ci.yml` (`docs` 작업과 코드 시험 작업에 `node --test tools/site-routing.test.mjs tools/hanpan-release/*.test.mjs` 추가. 홈페이지 시험은 지금 자동 검사에서 돌지 않는다)

- [ ] **Step 1:** `workflow_dispatch`, 입력 `release_tag`(필수). `github.ref == 'refs/heads/main'`일 때만, 권한 `contents: read`. 태그 모양은 `windows-build.yml`의 `attach`와 같은 정규식으로 본다. 입력은 `env`로만 넘긴다.
- [ ] **Step 2:** `gh release download`로 작업 1의 여섯 파일과 `latest*.yml`을 받고, 안내 파일의 `sha512`와 맞는지 본 뒤 `upload-release.mjs`를 돌린다.
- [ ] **Step 3:** `HANPAN_STORAGE_*`가 비어 있으면 빠진 이름을 적고 멈춘다.
- [ ] **Step 4:** 커밋 `ci: publish release files to storage by hand from main`.
- [ ] **Step 5: 멈춘다.** "사용자가 직접 할 일"이 끝났다는 답을 받는다.
- [ ] **Step 6:** 작업 1~3을 먼저 PR로 병합하고 `gh workflow run publish-storage.yml --ref main -f release_tag=v0.23.6`을 돌린다. 기대: 여섯 줄 모두 `uploaded`. 한 번 더 돌리면 여섯 줄 모두 `same`.
- [ ] **Step 7:** 그 계정으로 덮어쓰기(`x-upsert: true`)와 지우기를 시험 파일에 해 보고 둘 다 막히는지 본다. 이 계정으로 tenai.kr의 다른 버킷에 올리기가 막히는지도 본다. 다른 회원의 올리기는 정책 조건이 계정 번호 하나인 것으로 막는다(버킷 전체에 열린 기존 정책이 있는지 SQL로 확인한다). 막히지 않으면 멈추고 알린다.

### Task 4: 홈페이지

**Files:**

- Create: `site/api/download.js`, `site/updates/*` (작업 2의 결과, 0.23.6)
- Modify: `site/vercel.json`, `site/assets/site.js:43-61`, `site/{ko,en,vi}/index.html`(`.download-link`, `.mac-link`의 `href`), `site/stats.html`(표 이름을 "GitHub에서 받은 수(앱의 옛 업데이트 포함)"로)
- Test: `tools/site-routing.test.mjs`

**Interfaces:**

- Consumes: `site/updates/release.json`.
- Produces: `/download/<platform>` → 307 `/dl/<버전>/<파일>`, `/dl/:path*` → 307 `https://<프로젝트>.supabase.co/storage/v1/object/public/hanpan-releases/releases/:path*`.

- [ ] **Step 1: 실패하는 시험을 쓴다.**
  - `download.js`가 `windows`에 307과 `/dl/0.23.6/Hanpan-Setup-0.23.6.exe`를, 모르는 값에 404를 준다.
  - `vercel.json`에 `/dl/:path*` redirect(`permanent: false`)와 `/download/:platform` rewrite가 있다.
  - 세 언어 페이지의 `.download-link`·`.mac-link`가 모두 `/download/…`를 가리킨다.
  - `site.js`에 `api.github.com`이 없다.
  - `site/updates/`의 모든 파일 주소가 `/dl/<그 파일의 version>/`으로 시작한다.
- [ ] **Step 2:** `node --test tools/site-routing.test.mjs` → FAIL.
- [ ] **Step 3: 구현한다.** `site.js`는 `/updates/release.json`으로 `.version`, `.file-name` 글자만 바꾼다. 클릭 세기는 그대로 둔다.
- [ ] **Step 4:** 시험 → PASS. Vercel 미리 보기에서 세 단추를 눌러 파일이 받아지는지 본다.
- [ ] **Step 5:** 커밋 `feat(site): download from hanpan.tenai.kr instead of GitHub`, PR. **화면 동작과 환경 변수가 걸린 변경이므로 병합 전에 사용자에게 묻는다.**
- [ ] **Step 6:** 병합 뒤 `https://hanpan.tenai.kr/download/windows`를 끝까지 받아 크기 246,217,944와 서명 `TEN AI Co., Ltd.`를 확인한다.
- [ ] **Step 7: 구청 PC에서 홈페이지 단추로 설치 파일이 받아지는지 사용자가 확인한다.** 막히면 2단계로 넘어가지 않는다.

---

## 2단계: 앱 자동 업데이트 (0.23.7, PR 하나와 릴리스)

### Task 5: 앱의 업데이트 주소

**Files:**

- Modify: `packages/i18n/src/product.ts`, `packages/electron-utils/src/github-menu.ts`, `packages/electron-utils/src/index.ts`, `apps/shell/electron-builder.cjs:1177-1183`, `apps/shell/src/main/updater.ts`, `apps/shell/src/main/update-notes.ts`
- Test: `apps/shell/tests/update-feed-config.test.ts`, `apps/shell/tests/updater.test.ts`, `apps/shell/tests/update-notes.test.ts`(없으면 만든다), `packages/i18n/tests/product.test.ts`

**Interfaces:**

- Produces:
  - `PRODUCT_SITE_URL = 'https://hanpan.tenai.kr/'` (i18n)
  - `PRODUCT_UPDATE_FEED_URL = 'https://hanpan.tenai.kr/updates/'` (i18n)
  - `notesNewerThan(input: unknown, currentVersion: string): unknown` (update-notes)

- [ ] **Step 1: 실패하는 시험을 쓴다.**
  - `config.publish`가 `[{ provider: 'generic', url: PRODUCT_UPDATE_FEED_URL }]`이고, 서명 켠 설정의 `publisherName`은 전과 같다.
  - 직접 받기: 정식판은 `PRODUCT_SITE_URL`, `0.3.0-beta.1`은 GitHub의 그 버전 페이지.
  - `notesNewerThan([0.23.8, 0.23.7, 0.23.6], '0.23.6')`은 앞의 둘만, 글자 하나짜리 본문은 그대로, 버전 모양이 틀린 항목은 뺀다.
  - 실제 `GenericProvider`에 127.0.0.1 서버를 물려 `latest.yml`과 `beta.yml`을 읽고, `/dl/…` 주소가 서버 주소로 풀린다.
  - `installResumeDownload`가 307을 따라가고, 끊긴 뒤 `Range`로 이어 받아 SHA-512가 맞는다.
- [ ] **Step 2:** `npm run test -w @genoffice/shell -- update-feed-config updater update-notes update-resume` → 새 시험 FAIL.
- [ ] **Step 3: 구현한다.** `fullChangelog`, `allowPrerelease`는 GitHub 방식 전용이라 뺀다. `normalizeReleaseNotes`를 부르는 두 곳 앞에 `notesNewerThan`을 넣는다. 파일 위쪽 설명 주석도 새 길로 고친다.
- [ ] **Step 4:** 같은 시험과 `npm run test -w @genoffice/i18n -w @genoffice/electron-utils` → PASS.
- [ ] **Step 5:** 커밋 `feat(hanpan): update from hanpan.tenai.kr instead of GitHub`.

### Task 6: 문서

**Files:**

- Create: `docs/tracking/decisions/0105-hanpan-download-host.md`
- Modify: `docs/tracking/decisions/index.md`, `PRIVACY.md`(49행), `docs/releasing.ko.md`, `.claude/skills/release-ieumoffice/SKILL.md`, `docs/standards.md`(주소 상수), `docs/매뉴얼.md`, `docs/프로젝트이해.md`, `apps/shell/AGENTS.md`, `apps/shell/src/renderer/src/i18n/help/topics/install.{ko,en,vi}.md`

- [ ] **Step 1:** 릴리스 절차를 "GitHub 공개 → `publish-storage` 실행 → `make-feed` → 홈페이지 PR 병합" 순서로 고친다. 되돌리기는 "안내 파일 PR 되돌리기"로 적는다.
- [ ] **Step 2:** 개인정보 문서에 업데이트 확인이 가는 곳(Vercel, Supabase)을 적는다.
- [ ] **Step 3:** `npm run check:help-langs`, `npm run format:check` → PASS. 커밋 `docs(hanpan): the new download and update address`.

### Task 7: 실제 업데이트 확인과 0.23.7

- [ ] **Step 1:** 이 가지로 서명 없는 시험 판을 만든다(버전만 `0.23.5`로 덮어씀). 임시 프로필로 켜서 운영 주소의 0.23.6을 알아보고, 바뀐 내용을 보여 주고, 끝까지 받는지 본다. **설치는 누르지 않는다**(이 PC에 깔린 한판을 바꾸게 된다). 받은 파일의 SHA-512와 서명을 확인한다.
- [ ] **Step 2:** 설치 파일 출시이므로 전체 시험을 한 번 돌린다. reviewer에게 설계서·계획서와 변경을 대조시킨다.
- [ ] **Step 3:** PR 병합과 **0.23.7 출시는 각각 사용자 승인을 받는다.** 업데이트 소식은 한 줄로 쓴다.
- [ ] **Step 4:** 0.23.6 앱이 GitHub를 통해 0.23.7로 올라가는지 확인한다.
- [ ] **Step 5:** 0.23.7이 새 주소에서 다음 버전을 받는 것은 다음 출시 때 확인한다. 그때까지 "새 길로 실제 설치까지 확인"은 남은 일로 적어 둔다.
