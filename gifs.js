// GIF 목록. 새 GIF를 추가하려면 gifs/ 폴더에 파일을 넣고 여기에 항목을 하나 추가하세요.
// "frames": N 이 있으면 카드를 눌렀을 때 frames/<파일명>/01.png ~ N 장을 한 장씩 넘겨 볼 수 있습니다 (gifgen build.py가 만듦).
window.GIFS = [
  {
    "file": "pattern1_min.gif",
    "frames": 6,
    "node": ["6-1 LangGraph", "6-2 뉴스레터 에이전트"],
    "title": "패턴 1: 프롬프트 체이닝",
    "keywords": ["프롬프트 체이닝", "체이닝", "체인", "prompt chaining", "chaining", "chain", "순차", "단계", "직렬", "LLM 호출", "LangGraph", "워크플로", "패턴1"],
    "description": "LLM 호출을 순서대로 잇는 흐름"
  },
  {
    "file": "pattern2_min.gif",
    "frames": 7,
    "node": ["6-1 LangGraph", "6-4 고객 응대 에이전트"],
    "title": "패턴 2: 라우팅",
    "keywords": ["라우팅", "routing", "router", "라우터", "분류", "classify", "분기", "조건부 엣지", "conditional edge", "용어", "예시", "요약", "LangGraph", "워크플로", "패턴2"],
    "description": "요청을 분류해 한 갈래로 보내는 흐름"
  },
  {
    "file": "pattern3_parallel.gif",
    "frames": 15,
    "node": "6-1 LangGraph",
    "title": "패턴 3: 병렬화",
    "keywords": ["병렬화", "병렬", "parallelization", "parallel", "동시 실행", "fan-out", "fan-in", "aggregator", "합치기", "서브 에이전트", "subagent", "subgraph", "가장 늦은 노드", "LLM Call", "LangGraph", "워크플로", "패턴3"],
    "description": "여러 호출을 동시에 돌리고 합치는 흐름"
  },
  {
    "file": "pattern4_min.gif",
    "frames": 8,
    "node": "6-1 LangGraph",
    "title": "패턴 4: 오케스트레이터-워커",
    "keywords": ["오케스트레이터", "워커", "오케스트레이터-워커", "orchestrator", "worker", "orchestrator-worker", "Send", "Send API", "동적 분배", "섹션", "synthesize", "종합", "합성", "LangGraph", "워크플로", "패턴4"],
    "description": "LLM이 워커 수를 정해 나눠 맡기는 흐름"
  },
  {
    "file": "orchestrator_vs_parallel_dot.gif",
    "frames": 9,
    "node": "6-1 LangGraph",
    "title": "오케스트레이터-워커 vs 병렬화 비교",
    "keywords": ["오케스트레이터", "워커", "병렬화", "병렬", "비교", "차이", "vs", "orchestrator", "worker", "parallel", "parallelization", "Send", "동적", "정적", "LangGraph", "워크플로"],
    "description": "두 패턴의 노드 개수 차이 비교"
  },
  {
    "file": "pattern5_min.gif",
    "frames": 6,
    "node": "7-11 Langfuse로 에이전트 품질 지키기",
    "title": "패턴 5: 평가자-최적화자",
    "keywords": ["평가자", "최적화자", "평가자-최적화자", "evaluator", "optimizer", "evaluator-optimizer", "피드백", "루프", "반복", "재시도", "생성", "평가", "PASS", "통과", "불합격", "LangGraph", "워크플로", "패턴5"],
    "description": "통과할 때까지 생성·평가를 반복하는 루프"
  },
  {
    "file": "rag-state_edit.gif",
    "frames": 13,
    "node": "4-5 RAG 가이드 챗봇",
    "title": "RAG에서 State 예시",
    "keywords": ["RAG", "State", "상태", "스테이트", "리듀서", "reducer", "문서 검색", "retrieve", "웹 검색", "web search", "평가자", "relevance", "관련성", "답변 생성", "re-generate", "재생성", "retry_count", "context", "LangGraph"],
    "description": "RAG 그래프를 지나며 State가 바뀌는 과정"
  },
  {
    "file": "workflow_vs_agent.gif",
    "frames": 8,
    "node": "5-1 반복하는 일, AI에게 맡기면 안 될까",
    "title": "Workflow와 Agent의 차이점",
    "keywords": ["Workflow", "워크플로", "워크플로우", "Agent", "에이전트", "차이", "차이점", "비교", "vs", "도구", "tool", "tool calling", "도구 호출", "LLM", "자율", "스스로 판단", "고정된 흐름", "미리 정해진 순서", "루프", "ReAct", "LangGraph"],
    "description": "흐름을 누가 정하는지 비교"
  },
  {
    "file": "newsletter_agent.png",
    "node": ["6-2 뉴스레터 에이전트", "6-3 나만의 뉴스레터 에이전트 구축하기"],
    "title": "뉴스레터 에이전트: 노드 다섯 개가 한 줄로",
    "keywords": ["뉴스레터", "newsletter", "뉴스레터 에이전트", "newsletter agent", "직렬", "한 줄", "순차", "수집", "collect", "선별", "select", "요약", "draft", "검수", "verify", "발행", "publish", "디스코드", "discord", "AI 소식", "articles", "picked", "drafts", "verified", "message", "State", "LangGraph", "실습", "6-2", "6-3"],
    "description": "뉴스레터 에이전트의 노드 흐름"
  },
  {
    "file": "expo_structure.png",
    "node": ["7-13 Expo로 휴대폰 앱 만들기", "7-14 Expo 앱 빌드하고 출시 준비하기"],
    "title": "Expo 구조",
    "keywords": ["Expo", "엑스포", "Expo Go", "엑스포 고", "Expo 서버", "npx expo start", "QR", "QR코드", "다운로드", "노트북", "폰", "휴대폰", "모바일", "앱", "모바일 앱", "React Native", "리액트 네이티브", "카메라", "기본 기능", "개발 서버", "mobile app", "7-13", "7-14", "빌드", "출시"],
    "description": "Expo 앱이 폰에서 실행되는 구조"
  },
  {
    "file": "tls_handshake.gif",
    "frames": 7,
    "node": "2-5 네트워크와 배포",
    "title": "TLS 1.3 핸드셰이크: 왕복 한 번이면 암호화가 시작된다",
    "keywords": ["TLS", "TLS 1.3", "TLS 핸드셰이크", "핸드셰이크", "핸드쉐이크", "handshake", "TLS handshake", "HTTPS", "SSL", "SSL/TLS", "암호화", "암호화 통신", "보안 연결", "자물쇠", "인증서", "certificate", "CertificateVerify", "인증기관", "CA", "ClientHello", "ServerHello", "Finished", "Application Data", "공개키", "개인키", "세션 키", "대칭키", "키 교환", "공유 키", "ECDHE", "Diffie-Hellman", "1-RTT", "RTT", "왕복", "TLS 1.2", "443", "네트워크", "배포", "도메인", "브라우저", "서버", "network"],
    "description": "HTTPS 연결이 암호화되기까지의 흐름"
  }
];
