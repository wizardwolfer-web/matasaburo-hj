# 근성장 노트

개인 운동, 식단 기록 PWA. 빌드 없이 GitHub Pages에서 그대로 동작한다.

- 기록은 모두 폰의 IndexedDB에만 저장된다. 저장소에는 개인 기록이 없다.
- 루틴 데이터: `js/routine.js` (routine-v3)
- 앱 파일을 고치면 `sw.js`의 `VERSION`을 올린다.

## 구글 드라이브 백업 설정

1. https://console.cloud.google.com 에서 프로젝트를 하나 만든다.
2. API 및 서비스 > 라이브러리에서 Google Drive API를 사용 설정한다.
3. OAuth 동의 화면: User type 외부, 앱 이름 아무거나, 테스트 사용자에 본인 구글 계정을 추가한다.
4. 사용자 인증 정보 > 사용자 인증 정보 만들기 > OAuth 클라이언트 ID, 유형 웹 애플리케이션.
   승인된 자바스크립트 원본에 `https://wizardwolfer-web.github.io` 를 넣는다.
5. 만들어진 클라이언트 ID(`...apps.googleusercontent.com`)를 앱의 설정 > 구글 드라이브에 붙여 넣는다.

권한은 drive.file이라 이 앱이 만든 `matasaburo-backup.json` 하나만 읽고 쓴다.
