# 소프트웨어 개발 · 정보보안/시스템 포트폴리오

채용 담당자와 기술 면접관이 핵심 프로젝트의 문제 해결 과정, 기술적 선택 근거, 트러블슈팅 경험을 빠르게 파악할 수 있도록 설계한 정적 포트폴리오 웹사이트입니다.  
GitHub Pages에서 별도 빌드 과정 없이 즉시 구동되며, 브라우저 내 **편집 모드** 또는 `data/portfolio.json` 수정을 통해 본인 정보·프로젝트·첨부파일·링크를 직접 관리할 수 있습니다.

## 디렉터리 구조

```text
.
├── .github/workflows/deploy.yml  # GitHub Pages 자동 배포 워크플로
├── .nojekyll                     # Jekyll 비활성화 (정적 파일 그대로 서빙)
├── index.html                    # Semantic HTML 메인 랜딩 페이지 + 모달/편집 Drawer
├── css/
│   └── styles.css                # 접근성(Skip Link), 줄 수 제한, 스크롤바 보조 스타일
├── js/
│   ├── tailwind-config.js        # 디자인 토큰(컬러, 폰트, 타이포, 트랜지션)
│   ├── default-data.js           # file:// 직접 열기용 폴백 데이터
│   ├── app.js                    # 데이터 로드, XSS 안전 DOM 렌더링, 필터/모달 제어
│   └── editor.js                 # 브라우저 기반 직접 편집, 파일 첨부, JSON 내보내기
├── data/
│   └── portfolio.json            # 포트폴리오 콘텐츠 원본 데이터 (수정 대상)
└── assets/                       # 프로필/프로젝트 이미지 및 첨부 PDF·문서 저장 폴더
```

## 내용 수정 · 파일 첨부 · 링크 연결 방법

### 방법 1) 웹 브라우저에서 직접 편집하기 (가장 간편)
1. 사이트 상단의 **편집** 버튼(또는 URL 뒤에 `?edit=1`)을 클릭합니다.
2. **기본 정보 · 링크**, **프로젝트 · 첨부파일**, **핵심 역량 · 스택**, **트러블슈팅 · 학력** 탭에서 내용을 수정합니다.
   - **파일 첨부**: 프로필 이미지, 이력서 PDF, 프로젝트 보고서 등을 바로 선택해 미리보기할 수 있습니다.
   - **링크 걸기**: GitHub 저장소, 데모/블로그 URL, `./assets/resume.pdf` 등 상대 경로를 입력할 수 있습니다.
3. **브라우저 저장 (즉시 반영)** 으로 화면을 확인한 뒤, **portfolio.json 내보내기**를 눌러 다운로드한 파일을 저장소의 `data/portfolio.json`으로 덮어쓰고 GitHub에 커밋합니다.
   > 참고: 800KB 이상 큰 파일(PDF, 고해상도 이미지)은 `assets/` 폴더에 직접 넣고 `./assets/파일명` 경로를 입력하는 것을 권장합니다.

### 방법 2) `data/portfolio.json` 직접 수정하기
GitHub 웹 UI나 코드 에디터에서 `data/portfolio.json`을 수정하고 커밋하면 GitHub Actions가 자동으로 다시 배포합니다.

## 로컬 실행 방법

```bash
# Python 내장 서버
python -m http.server 8080
# 또는 Node.js
npx serve .
```

브라우저에서 `http://localhost:8080`으로 접속합니다.

## GitHub Pages 배포 설정

1. GitHub 저장소의 **Settings > Pages** 로 이동합니다.
2. **Build and deployment > Source** 를 **GitHub Actions** 로 선택합니다.
3. `main` (또는 `master`) 브랜치에 push하면 `.github/workflows/deploy.yml`이 실행되어 `https://<username>.github.io/<repo>/` 주소로 자동 배포됩니다.
