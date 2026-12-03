// Fallback portfolio data for file:// previews where fetch('./data/portfolio.json') is blocked by CORS.
// On GitHub Pages or any HTTP server, data/portfolio.json is loaded first.
window.DEFAULT_PORTFOLIO_DATA = {
  meta: {
    title: "포트폴리오 — 소프트웨어 개발 · 정보보안 · 시스템",
    description: "문제 해결 과정과 기술적 깊이를 담은 소프트웨어 개발 및 정보보안/시스템 포트폴리오",
    isTemplateNotice: true
  },
  profile: {
    name: "이름을 입력하세요",
    englishName: "Your Name",
    roleShort: "Security & Systems Dev",
    statusBadge: "소프트웨어 개발 · 정보보안/시스템 포지션",
    headline: "원인을 끝까지 추적하고,\n안전하고 재현 가능한 시스템을 만듭니다.",
    summary: "네트워크와 시스템 동작 원리에 대한 이해를 바탕으로 안전한 소프트웨어를 설계합니다. 로컬 환경 트러블슈팅부터 자동화 도구 구축까지, 근거 있는 기술 선택과 문제 해결 과정을 기록합니다.",
    location: "거주 지역 (예: 서울)",
    availability: "합류 가능 여부 입력",
    email: "your.email@example.com",
    avatar: "./assets/avatar-placeholder.svg",
    avatarAlt: "개발자 프로필 일러스트",
    highlights: [
      { value: "System", label: "원인 추적 · 디버깅", tone: "primary" },
      { value: "Security", label: "안전한 설계 · 검증", tone: "secondary" },
      { value: "Docs", label: "재현 가능한 기록", tone: "neutral" }
    ],
    primaryStack: "Python · Linux · Network/Security",
    links: [
      { label: "GitHub", url: "https://github.com/gunkim917-gun", icon: "code" },
      { label: "기술 블로그", url: "https://velog.io", icon: "article" },
      { label: "이력서 / 첨부파일", url: "", icon: "description", attachmentName: "" }
    ]
  },
  about: {
    title: "핵심 역량",
    subtitle: "문제를 정의하고, 근거를 검증하며, 재현 가능한 형태로 남기는 개발 방식을 지향합니다.",
    strengths: [
      {
        icon: "bug_report",
        tone: "primary",
        title: "근본 원인 기반 트러블슈팅",
        description: "증상만 임시로 우회하지 않고 패킷, 로그, 프로세스 상태를 단계별로 분리 검증해 재현 가능한 해결책을 만듭니다."
      },
      {
        icon: "shield_lock",
        tone: "secondary",
        title: "보안과 안정성을 고려한 설계",
        description: "입력 검증, 최소 권한 원칙, 민감정보 분리 등 기본적인 보안 요구사항을 구현 초기 단계부터 반영합니다."
      },
      {
        icon: "terminal",
        tone: "neutral",
        title: "실습 환경 자동화 및 문서화",
        description: "누구나 동일한 조건에서 검증할 수 있도록 실행 스크립트, 설정 예시, 트러블슈팅 문서를 함께 관리합니다."
      }
    ]
  },
  categories: [
    { id: "all", label: "전체" },
    { id: "security", label: "정보보안 · 네트워크" },
    { id: "system", label: "시스템 · 자동화" },
    { id: "web", label: "웹 · 소프트웨어" }
  ],
  projects: [
    {
      id: "env-repro-lab",
      category: "security",
      period: "작성 예시 · 개인 프로젝트",
      title: "로컬 실습 환경 포트 충돌 · 프록시 검증 도구",
      summary: "로컬 환경의 포트 충돌과 프록시 설정 이슈를 단계적으로 검증해 재현 가능한 보안/네트워크 실습 환경을 구축했습니다.",
      problem: "실습 환경 실행 시 로컬 포트 점유와 프록시 우회 설정이 얽혀 요청이 정상 전달되지 않는 문제가 반복되었습니다.",
      approach: "Python 진단 스크립트로 포트 바인딩 상태와 프록시 환경 변수를 사전 점검하고, 격리된 설정 템플릿을 분리해 원인을 단계적으로 검증했습니다.",
      result: "환경 구축 실패 원인을 체크리스트와 자동 점검 스크립트로 표준화해, 다른 머신에서도 동일하게 재현 가능한 실습 구성을 확보했습니다.",
      tags: ["Python", "Network/Security", "Debugging"],
      image: "./assets/project-network.svg",
      imageAlt: "네트워크 포트 및 프록시 진단 다이어그램",
      repoUrl: "https://github.com/gunkim917-gun",
      demoUrl: "",
      attachmentUrl: "",
      attachmentName: ""
    },
    {
      id: "log-audit-cli",
      category: "system",
      period: "작성 예시 · 개인 프로젝트",
      title: "시스템 접근 로그 분석 및 이상 패턴 점검 CLI",
      summary: "비정형 서버/인증 로그를 파싱해 비정상 접근 시도와 반복 오류를 빠르게 식별하는 경량 점검 도구를 구현했습니다.",
      problem: "대량의 텍스트 로그에서 인증 실패 패턴과 시간대별 이상 징후를 수작업으로 확인하는 데 시간이 오래 걸렸습니다.",
      approach: "정규식 기반 파서와 스트리밍 처리 구조를 적용해 메모리 사용을 낮추고, 필터 조건별 요약 리포트를 터미널과 JSON으로 출력하도록 설계했습니다.",
      result: "로그 확인 절차를 단일 CLI 명령으로 단순화하고, 오탐을 줄이기 위해 예외 패턴 화이트리스트 설정 구조를 분리했습니다.",
      tags: ["Python", "Linux", "Log Analysis"],
      image: "./assets/project-security.svg",
      imageAlt: "시스템 로그 분석 및 보안 점검 일러스트",
      repoUrl: "https://github.com/gunkim917-gun",
      demoUrl: "",
      attachmentUrl: "",
      attachmentName: ""
    },
    {
      id: "secure-portfolio-web",
      category: "web",
      period: "작성 예시 · 웹 구현",
      title: "정적 포트폴리오 및 브라우저 기반 콘텐츠 편집기",
      summary: "백엔드 서버나 API 키 노출 없이 GitHub Pages에서 동작하며, 브라우저에서 직접 수정 및 JSON 내보내기가 가능한 정적 웹을 구축했습니다.",
      problem: "정적 호스팅 환경에서는 코드를 직접 수정하지 않고 콘텐츠, 링크, 첨부 파일을 갱신하기 번거로웠습니다.",
      approach: "데이터 스키마(portfolio.json)와 UI 렌더링을 분리하고, 클라이언트 측 편집 Drawer와 안전한 DOM 바인딩(textContent/URL 검증)을 적용했습니다.",
      result: "XSS 위험이 있는 HTML 문자열 삽입을 배제하고, 키보드 내비게이션과 반응형 레이아웃을 유지한 채 GitHub Pages 배포까지 자동화했습니다.",
      tags: ["HTML/CSS", "JavaScript", "GitHub Pages"],
      image: "./assets/project-system.svg",
      imageAlt: "웹 아키텍처 및 데이터 흐름 일러스트",
      repoUrl: "https://github.com/gunkim917-gun",
      demoUrl: "",
      attachmentUrl: "",
      attachmentName: ""
    }
  ],
  skills: [
    {
      title: "Software Development",
      icon: "code_blocks",
      tone: "primary",
      items: [
        "Python, TypeScript/JavaScript 기반 CLI 및 웹 애플리케이션 구현",
        "입력값 검증, 예외 처리, 모듈 분리를 통한 유지보수 가능한 코드 작성",
        "Git 브랜치 전략 및 GitHub Actions를 활용한 정적 배포 자동화"
      ]
    },
    {
      title: "Security & Network",
      icon: "verified_user",
      tone: "secondary",
      items: [
        "HTTP/HTTPS, 프록시, 포트/소켓 동작 이해 및 패킷·요청 흐름 점검",
        "웹 보안 기본 원칙(XSS/CSRF 방어, 민감정보 분리, 접근 제어) 적용",
        "인증/접근 로그 분석을 통한 이상 행위 추적 및 재현 검증"
      ]
    },
    {
      title: "System & Tools",
      icon: "dns",
      tone: "neutral",
      items: [
        "Linux 쉘 환경 구성, 프로세스·포트 진단 및 권한 관리",
        "Docker 컨테이너 기반의 격리된 테스트·실습 환경 구성",
        "기술 문서화 및 트러블슈팅 과정의 체계적 기록"
      ]
    }
  ],
  troubleshooting: [
    {
      title: "로컬 프록시 및 포트 바인딩 충돌 원인 분리",
      badge: "Network / Debug",
      description: "단순 재설치 대신 리스닝 포트 점유 프로세스와 시스템 프록시 환경 변수를 계층별로 점검해, 재현 조건과 해결 순서를 명확히 정리했습니다."
    },
    {
      title: "정적 호스팅 환경에서의 동적 콘텐츠 관리 구조 개선",
      badge: "Architecture",
      description: "HTML 마크업에 하드코딩된 데이터를 JSON 스키마로 분리하고 안전한 DOM 렌더링을 적용해 유지보수성과 XSS 방어를 함께 확보했습니다."
    }
  ],
  education: [
    {
      period: "기간 입력 (예: 2022.03 — 2026.02)",
      title: "학력 또는 수료 과정을 입력하세요",
      description: "전공, 핵심 이수 과목, 스터디 또는 프로젝트 활동을 사실 기반으로 간결하게 작성하세요."
    },
    {
      period: "취득 연도 입력 (예: 2025)",
      title: "보유 자격 · 교육 이수 (선택)",
      description: "실제 보유한 자격증이나 수료한 교육만 입력하고, 없는 항목은 편집 모드에서 삭제할 수 있습니다."
    }
  ],
  certifications: ["자격/관심 분야 태그 예시 (편집 가능)"],
  contact: {
    headline: "프로젝트와 기술 이야기는 언제든 환영합니다.",
    description: "상단 또는 하단의 편집 버튼을 통해 본인 정보, 프로젝트, 파일 링크를 직접 수정한 뒤 GitHub에 반영할 수 있습니다."
  }
};
