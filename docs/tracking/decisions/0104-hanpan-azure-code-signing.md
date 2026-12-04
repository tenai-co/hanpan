# 0104 한판의 Windows 정식판은 Microsoft Azure Artifact Signing으로 TEN AI Co., Ltd. 이름의 서명을 붙인다

## 맥락

한판의 Windows 설치 파일은 0.23.3까지 서명 없이 나갔다. 그래서 설치할 때마다 Windows가 "알 수 없는 게시자" 경고를 띄웠고, 회사 PC처럼 서명 없는 프로그램을 막는 곳(스마트 앱 컨트롤, WDAC·AppLocker, 일부 백신)에서는 설치 파일이나 설치된 도우미 프로그램(`xlsx-sidecar.exe` 등)이 막힐 수 있었다. 오픈소스용 무료 서명(SignPath Foundation)을 신청해 두었지만 결과가 나지 않았다. 회사(TEN AI Co., Ltd.)가 Microsoft Azure Artifact Signing(옛 이름 Trusted Signing) 계정 `tenai-signing`과 공개 신뢰(Public Trust) 인증서 프로필 `tenai-public-cert`를 만들었고, 인증서의 이름(CN)은 Microsoft가 확인한 법인 이름 `TEN AI Co., Ltd.`다.

## 결정

- **GitHub Actions의 Windows build에서 손으로 시작한 실행은 서명한다.** 워크플로가 `HANPAN_AZURE_SIGN=1`을 켜면 `apps/shell/electron-builder.cjs`가 electron-builder 26.15의 `win.azureSignOptions`(계정 `tenai-signing`, 프로필 `tenai-public-cert`, SHA256, Microsoft 시간 도장 서버)를 넣는다. electron-builder가 `Hanpan.exe`, 제거 프로그램, `elevate.exe`, 설치 파일을 서명하고, `afterPack`이 `resources\` 아래 이 저장소가 만드는 도우미 네 개(`native\xlsx-sidecar.exe`, `ocr\win-ocr.exe`, `quicklook\win-quicklook.exe`, `share\win-share.exe`)를 같은 서명기로 서명한다. 파일 하나로 넣는 `extraResources`는 electron-builder가 서명하지 않고 복사만 하기 때문이다. `forceCodeSigning`을 켜서 서명이 안 된 파일이 하나라도 있으면 빌드가 멈춘다.
- **Azure 로그인은 GitHub OIDC로 한다.** `azure/login`이 앱 등록 `tenai-github-signing`(회사 저장소들이 함께 쓴다)으로 로그인하고, 그 앱 등록의 페더레이션 자격 증명은 `repo:tenai-co@363311323/hanpan@1478625162:ref:refs/heads/main`만 믿는다(이 저장소는 GitHub의 숫자 ID가 든 주체 형식을 쓴다, 2026-12-04 설정). 저장소에 저장하는 값은 비밀 `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`와 변수 `AZURE_SIGNING_ENDPOINT`뿐이고, 비밀번호 같은 값은 없다. `AZURE_CLIENT_SECRET` 비밀이 있으면 그것으로 서명하는 예비 길이 된다(OIDC 로그인은 건너뛴다). 이 비밀이 있는 동안에는 "`main`에서만 서명"을 Azure가 아니라 워크플로의 검사만 지키므로 비상일 때만 둔다. 서명기(TrustedSigning PowerShell 모듈)는 Azure의 `DefaultAzureCredential`을 써서, 환경에 비밀이 없으면 Azure CLI 로그인을 쓴다. app-builder-lib 26.15.3의 서명 코드는 `AZURE_*` 환경 변수를 스스로 요구하지 않는다.
- **켜졌는데 값이 없으면 서명 없이 만들지 않고 멈춘다.** 워크플로의 "Check the signing settings"가 빠진 이름을 적고 실패한다. `electron-builder.cjs`도 같은 값을 확인하고, CLI 로그인이 `AZURE_TENANT_ID`·`AZURE_CLIENT_ID`와 다른 테넌트·앱이면 묶기 전에 멈춘다. 서명 실행은 `main`에서만 된다.
- **업데이트 잠금을 켠 채로 둔다.** 서명한 판의 `resources\app-update.yml`에 `publisherName: ["TEN AI Co., Ltd."]`가 들어가고, 그 판부터는 같은 이름(인증서 CN)으로 서명된 업데이트만 설치한다. 워크플로가 이 값과, 서명된 파일의 CN이 이 이름과 글자 하나까지 같은지를 확인한다.
- **0.23.3까지 설치한 사람은 첫 서명판으로 그대로 업데이트된다.** 그 판들의 `app-update.yml`에는 `publisherName`이 없고, electron-updater 6.8.9의 `NsisUpdater.verifySignature`는 그때 검사하지 않고 통과시킨다.
- **비상용 서명 없는 빌드를 남긴다.** Run workflow에서 `unsigned`를 체크하면 예전처럼 서명 없이 만들고 "서명이 없는지" 검사를 한다. 이 빌드는 결과물로만 남고 릴리스에 붙지 않는다(release_tag를 함께 주면 처음에 멈춘다). 끌어오기 요청(PR)의 빌드도 서명하지 않는다(페더레이션 자격 증명이 `main`만 믿고, PR 빌드는 배포하지 않는다).
- **서명한 실행은 결과를 검사한다.** 설치 파일, `Hanpan.exe`, 도우미 네 개와 앱 폴더의 모든 `.exe`가 Authenticode `Valid`이고, 서명자 이름에 `TEN AI Co., Ltd.`가 있고, 시간 도장이 있어야 한다.

## 택하지 않은 것

- **SignPath Foundation의 무료 서명.** 신청 결과를 기약 없이 기다려야 했고, 인증서 이름이 회사가 아니라 SignPath Foundation이 된다. 업데이트 잠금은 인증서 이름에 묶이므로, 나중에 회사 이름으로 옮기면 그 사이 설치한 사람이 업데이트를 받지 못한다.
- **업데이트 잠금 끄기(`verifyUpdateCodeSignature: false`).** 서명을 해도 잠금을 끄면 업데이트 서버가 뚫렸을 때 아무 파일이나 설치된다. 잠금을 켠 대가(서명이 끊기면 업데이트가 막힌다)는 아래 "결과"에 적은 대로 관리한다.
- **`Azure/artifact-signing-action`을 따로 부르기.** 설치 파일은 electron-builder가 묶는 중에 안쪽 파일부터 서명해야 해서, 묶은 뒤에 한 번 부르는 동작으로는 `Hanpan.exe`와 도우미를 설치 파일 안에 서명된 채로 넣을 수 없다.
- **비밀번호(client secret)를 기본으로 쓰기.** 만료 관리가 필요하고 새면 누구나 서명할 수 있다. OIDC는 저장할 비밀이 없고 `main`의 실행만 믿는다.
- **DLL까지 서명하기.** electron-builder는 기본으로 `.exe`만 서명한다. Electron의 DLL은 이 저장소가 만든 것이 아니다. 검사 단계는 DLL의 서명 상태를 목록으로만 남긴다.

## 결과

- 첫 서명판부터 설치 창에 게시자 `TEN AI Co., Ltd.`가 보인다. **SmartScreen 경고는 바로 사라지지 않는다.** Microsoft Learn의 Artifact Signing FAQ는 평판이 내려받기 기록이 쌓이면서 저절로 생긴다고 설명한다. 처음 몇 판은 "Windows의 PC 보호" 창이 계속 뜰 수 있다.
- **서명이 끊기면 업데이트가 막힌다.** 서명판을 설치한 사람은 서명 없는 판이나 다른 이름으로 서명한 판을 업데이트로 받지 않는다(업데이트 창이 실패를 두 번 겪으면 내려받기 페이지를 연다). Azure 구독 요금 미납, 신원 확인 만료(Microsoft가 60일 전부터 알린다), 계정·프로필 삭제가 그런 경우다. 신원 확인과 구독은 저장소 주인이 챙긴다. 인증서는 사흘짜리를 Microsoft가 매일 새로 내지만 이름(CN)은 확인된 법인 이름으로 고정이라 잠금은 계속 맞는다.
- `unsigned` 비상 빌드는 서명판 사용자에게 업데이트로 가지 않는다. 손으로 내려받아 설치해야 한다.
- 원본(GenOffice)의 서명 방식(`GENOFFICE_WIN_SIGN_MODE`, `scripts/win-sign.cjs`)은 원본을 받아오기 쉽게 코드에 남겨 두지만, 이 저장소에는 스크립트가 없고 `HANPAN_AZURE_SIGN`과 함께 켜면 빌드가 멈춘다.
- 확인 필요: 이 결정을 쓴 날(2026-12-03)에는 아직 Actions에서 서명 실행을 돌려 보지 않았다. 단위 시험(`apps/shell/tests/azure-signing-config.test.ts`)은 설정, 도우미 서명 목록, `app-update.yml`의 `publisherName`, electron-updater의 검사 동작을 의존 패키지의 실제 코드로 확인한다. 첫 서명 실행에서 GitHub 실행기의 Azure 자격 증명 순서(관리 ID 확인을 건너뛰는지)와 서명 결과를 확인한다.
