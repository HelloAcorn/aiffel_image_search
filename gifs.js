// GIF 목록. 새 GIF를 추가하려면 gifs/ 폴더에 파일을 넣고 여기에 항목을 하나 추가하세요.
// "frames": N 이 있으면 카드를 눌렀을 때 frames/<파일명>/01.png ~ N 장을 한 장씩 넘겨 볼 수 있습니다 (gifgen build.py가 만듦).
window.GIFS = [
  {
    "file": "pattern1_min.gif",
    "frames": 6,
    "node": ["6-1 LangGraph", "6-2 뉴스레터 에이전트"],
    "title": "프롬프트 체이닝",
    "keywords": ["프롬프트 체이닝", "체이닝", "체인", "prompt chaining", "chaining", "chain", "순차", "단계", "직렬", "LLM 호출", "LangGraph", "워크플로"],
    "description": "LLM 호출을 순서대로 잇는 흐름"
  },
  {
    "file": "pattern2_min.gif",
    "frames": 7,
    "node": ["6-1 LangGraph", "6-4 고객 응대 에이전트"],
    "title": "라우팅",
    "keywords": ["라우팅", "routing", "router", "라우터", "분류", "classify", "분기", "조건부 엣지", "conditional edge", "용어", "예시", "요약", "LangGraph", "워크플로"],
    "description": "요청을 분류해 한 갈래로 보내는 흐름"
  },
  {
    "file": "pattern3_parallel.gif",
    "frames": 15,
    "node": "6-1 LangGraph",
    "title": "병렬화",
    "keywords": ["병렬화", "병렬", "parallelization", "parallel", "동시 실행", "fan-out", "fan-in", "aggregator", "합치기", "서브 에이전트", "subagent", "subgraph", "가장 늦은 노드", "LLM Call", "LangGraph", "워크플로"],
    "description": "여러 호출을 동시에 돌리고 합치는 흐름"
  },
  {
    "file": "pattern4_min.gif",
    "frames": 8,
    "node": "6-1 LangGraph",
    "title": "오케스트레이터-워커",
    "keywords": ["오케스트레이터", "워커", "오케스트레이터-워커", "orchestrator", "worker", "orchestrator-worker", "Send", "Send API", "동적 분배", "섹션", "synthesize", "종합", "합성", "LangGraph", "워크플로"],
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
    "title": "평가자-최적화자",
    "keywords": ["평가자", "최적화자", "평가자-최적화자", "evaluator", "optimizer", "evaluator-optimizer", "피드백", "루프", "반복", "재시도", "생성", "평가", "PASS", "통과", "불합격", "LangGraph", "워크플로"],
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
    "title": "뉴스레터 에이전트 예시",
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
    "title": "TLS 핸드셰이크 예시",
    "keywords": ["TLS", "TLS 1.3", "TLS 핸드셰이크", "핸드셰이크", "핸드쉐이크", "handshake", "TLS handshake", "HTTPS", "SSL", "SSL/TLS", "암호화", "암호화 통신", "보안 연결", "자물쇠", "인증서", "certificate", "CertificateVerify", "인증기관", "CA", "ClientHello", "ServerHello", "Finished", "Application Data", "공개키", "개인키", "세션 키", "대칭키", "키 교환", "공유 키", "ECDHE", "Diffie-Hellman", "1-RTT", "RTT", "왕복", "TLS 1.2", "443", "네트워크", "배포", "도메인", "브라우저", "서버", "network"],
    "description": "HTTPS 연결이 암호화되기까지의 흐름"
  },
  {
    "file": "react_loop.gif",
    "frames": 7,
    "node": "6-1 LangGraph",
    "title": "ReAct (Reason · Act · Observe)",
    "keywords": ["ReAct", "리액트", "Reasoning and Acting", "추론 행동", "도구 사용 루프", "tool loop", "agent loop", "에이전트 루프", "agent", "tools", "ToolNode", "tools_condition", "tool_calls", "도구 호출", "tool calling", "create_agent", "조건부 엣지", "conditional edge", "END", "LangGraph", "랭그래프", "에이전트", "Reason", "Act", "Observe", "Provide result", "생각", "행동", "관찰", "Thought", "Action", "Observation"],
    "description": "생각·행동·관찰을 반복하는 루프"
  },
  {
    "file": "reducer_merge.gif",
    "frames": 7,
    "node": "6-1 LangGraph",
    "title": "리듀서 (reducer)",
    "keywords": ["리듀서", "reducer", "Annotated", "operator.add", "병합", "merge", "State 병합", "상태 병합", "덮어쓰기", "덮어씌워짐", "overwrite", "슈퍼스텝", "super-step", "스텝", "병렬 실행", "병렬화", "parallelization", "팬아웃", "fan-out", "팬인", "fan-in", "덮어쓰기", "overwrite", "add_messages", "MessagesState", "LangGraph", "랭그래프", "State"],
    "description": "같은 키 동시 쓰기와 리듀서 병합"
  },
  {
    "file": "augmented_llm.png",
    "node": "6-1 LangGraph",
    "title": "증강된 LLM (augmented LLM)",
    "keywords": ["증강된 LLM", "augmented LLM", "증강 LLM", "LLM 증강", "augmentation", "검색", "retrieval", "RAG", "도구", "tools", "tool use", "도구 사용", "메모리", "memory", "에이전트 구성 요소", "에이전트 최소 단위", "building block", "Building Effective Agents", "Anthropic", "에이전트", "agent", "LangGraph"],
    "description": "검색·도구·메모리를 붙인 LLM 구조"
  },
  {
    "file": "tool_calling.gif",
    "frames": 9,
    "node": "6-4 고객 응대 에이전트",
    "title": "도구 호출 (tool calling)",
    "keywords": ["도구 호출", "tool calling", "tool call", "tool_call", "tool_calls", "function calling", "함수 호출", "펑션 콜링", "도구 명세", "tool schema", "bind_tools", "@tool", "ToolMessage", "ToolNode", "도구 실행", "시퀀스", "sequence diagram", "모델과 코드", "recursion_limit", "에이전트", "agent", "고객 응대", "LangChain", "LangGraph"],
    "description": "모델과 코드의 도구 호출 순서"
  },
  {
    "file": "confusion_matrix.gif",
    "frames": 6,
    "node": "6-4 고객 응대 에이전트",
    "title": "혼동 행렬 (confusion matrix)",
    "keywords": ["혼동 행렬", "혼동행렬", "confusion matrix", "오차 행렬", "분류 평가", "라우터 평가", "라우팅", "재현율", "recall", "정밀도", "precision", "정확도", "accuracy", "F1", "macro F1", "TP", "FP", "FN", "True Positive", "False Positive", "False Negative", "Actual", "Predicted", "대각선", "오분류", "misclassification", "classification_report", "scikit-learn", "sklearn", "평가 지표", "evaluation", "metrics", "고객 응대 에이전트"],
    "description": "혼동 행렬을 행과 열로 읽는 법"
  },
  {
    "file": "guardrail.gif",
    "frames": 7,
    "node": "6-4 고객 응대 에이전트",
    "title": "가드레일 (guardrail)",
    "keywords": ["가드레일", "guardrail", "guardrails", "출처 검사", "숫자 출처", "출처 역추적", "환각", "hallucination", "할루시네이션", "검증", "validation", "답변 검사", "출력 검사", "output check", "조회 결과", "도구 호출", "tool call", "재생성", "regenerate", "상담원 이관", "escalation", "에스컬레이션", "PASS", "FAIL", "고객 응대 에이전트", "안전장치", "입력 가드레일", "출력 가드레일", "input guardrail", "output guardrail", "위험 요청", "유해 요청", "차단", "거절", "refusal", "안전 분류기", "safety classifier", "콘텐츠 필터", "content filter", "jailbreak", "탈옥", "프롬프트 인젝션", "prompt injection", "폭탄", "개인정보", "PII", "safety", "안전"],
    "description": "위험·오류를 걸러내는 안전장치"
  },
  {
    "file": "human_in_the_loop.gif",
    "frames": 7,
    "node": ["6-9 사람이 승인하는 에이전트", "7-1 AI 기능을 서비스로 설계하기"],
    "title": "Human in the loop",
    "keywords": ["Human in the loop", "human-in-the-loop", "HITL", "휴먼 인 더 루프", "사람 승인", "사람이 승인", "승인", "approval", "반려", "거절", "reject", "interrupt", "resume", "Command", "체크포인터", "checkpointer", "thread_id", "멈춤 기준", "위험한 건", "자동화", "LangGraph", "AI 오류 대응", "환불", "에이전트"],
    "description": "위험한 건만 사람이 승인하는 흐름"
  },
  {
    "file": "sync_vs_async.gif",
    "frames": 5,
    "node": "7-1 AI 기능을 서비스로 설계하기",
    "title": "동기 vs 비동기",
    "keywords": ["동기", "비동기", "동기 처리", "비동기 처리", "동기 vs 비동기", "sync", "async", "synchronous", "asynchronous", "처리 방식", "작업 큐", "job queue", "task queue", "워커", "worker", "접수 응답", "완료 알림", "notification", "대기 시간", "latency", "백그라운드 작업", "background job", "LLM 서비스 설계", "AI 서비스"],
    "description": "동기와 비동기 처리 방식 비교"
  },
  {
    "file": "secret_vs_env.png",
    "node": "7-2 Google Cloud에 처음 배포하기",
    "title": "Secret Manager vs 환경변수",
    "keywords": ["Secret Manager", "시크릿 매니저", "시크릿", "secret", "환경변수", "환경 변수", "environment variable", "env", "API 키", "API key", "키 보관", "키 노출", "LLM_API_KEY", "Cloud Run", "리비전", "revision", "서비스 계정", "service account", "키 로테이션", "key rotation", "보안", "Google Cloud", "배포"],
    "description": "키 값이 남는 곳 비교"
  },
  {
    "file": "request_timeout.gif",
    "frames": 8,
    "node": "7-3 Cloud Run에서 AI 서비스 운영하기",
    "title": "요청 타임아웃 (request timeout)",
    "keywords": ["요청 타임아웃", "타임아웃", "request timeout", "timeout", "time out", "제한 시간", "연결 끊김", "504", "Gateway Timeout", "스트리밍", "streaming", "응답 지연", "LLM 응답 대기", "Cloud Run", "--timeout", "gcloud run services update", "잘린 답", "운영"],
    "description": "제한 시간을 넘으면 끊기는 요청"
  },
  {
    "file": "cicd.gif",
    "frames": 9,
    "node": "7-4 GitHub Actions로 자동 배포하기",
    "title": "CI/CD",
    "keywords": ["CI/CD", "CI", "CD", "지속적 통합", "지속적 배포", "continuous integration", "continuous deployment", "continuous delivery", "자동 배포", "배포 자동화", "GitHub Actions", "깃허브 액션", "러너", "runner", "git push", "푸시", "머지", "merge", "PR", "빌드", "build", "테스트", "test", "배포", "deploy", "파이프라인", "pipeline", "클라우드", "Cloud Run", "워크플로"],
    "description": "push부터 배포까지 일어나는 곳"
  },
  {
    "file": "github_actions_workflow.gif",
    "frames": 9,
    "node": "7-4 GitHub Actions로 자동 배포하기",
    "title": "GitHub Actions 워크플로",
    "keywords": ["GitHub Actions", "깃허브 액션", "워크플로", "workflow", "yml", "yaml", "deploy.yml", ".github/workflows", "on: push", "트리거", "trigger", "jobs", "job", "runs-on", "ubuntu-latest", "러너", "runner", "steps", "step", "uses", "run", "actions/checkout", "checkout", "setup-python", "pytest", "CI/CD", "CI", "CD", "자동 배포"],
    "description": "yml 한 줄이 러너에서 하는 일"
  },
  {
    "file": "docker_image.png",
    "node": "7-6 Dockerfile로 실행 환경 정하기",
    "title": "이미지 (Docker image)",
    "keywords": ["이미지", "도커 이미지", "Docker 이미지", "컨테이너 이미지", "image", "docker image", "container image", "docker build", "빌드", "build", "레이어", "layer", "읽기 전용", "read-only", "레지스트리", "registry", "Artifact Registry", "Docker Hub", "push", "태그", "tag", "FROM", "RUN", "COPY", "CMD", "리비전", "revision", "실행 환경", "틀", "Docker", "도커", "Dockerfile", "도커파일", "Cloud Run"],
    "description": "앱 실행에 필요한 것을 묶은 틀"
  },
  {
    "file": "docker_container.png",
    "node": "7-6 Dockerfile로 실행 환경 정하기",
    "title": "컨테이너 (container)",
    "keywords": ["컨테이너", "도커 컨테이너", "container", "docker container", "docker run", "실행", "프로세스", "process", "쓰기 레이어", "writable layer", "컨테이너 레이어", "환경변수", "포트", "port", "격리", "isolation", "인스턴스", "instance", "stateless", "휘발", "데이터 사라짐", "실행 환경", "Docker", "도커", "Dockerfile", "도커파일", "Cloud Run"],
    "description": "이미지를 실행한 것"
  },
  {
    "file": "redundancy.gif",
    "frames": 5,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "이중화 (액티브-스탠바이, 액티브-액티브)",
    "keywords": ["이중화", "redundancy", "액티브-스탠바이", "액티브 스탠바이", "active-standby", "액티브-액티브", "액티브 액티브", "active-active", "단일 장애점", "SPOF", "single point of failure", "장애 조치", "failover", "페일오버", "예비 서버", "고가용성", "high availability", "HA", "장애 감지", "서버 고장"],
    "description": "세 구성에서 서버 고장 시 요청 흐름"
  },
  {
    "file": "load_balancer.gif",
    "frames": 6,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "로드밸런서 (load balancer)",
    "keywords": ["로드밸런서", "로드 밸런서", "load balancer", "LB", "로드밸런싱", "load balancing", "부하 분산", "트래픽 분산", "라운드 로빈", "round robin", "서버 여러 대", "스케일 아웃", "scale out", "수평 확장", "리버스 프록시", "reverse proxy", "요청 분배", "무중단 배포", "고가용성"],
    "description": "요청을 서버 여러 대에 나누는 흐름"
  },
  {
    "file": "health_check.gif",
    "frames": 4,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "헬스체크",
    "keywords": ["헬스체크", "health check", "/health", "능동 헬스체크", "active health check", "로드밸런서", "load balancer", "장애 서버 제외", "무중단 배포", "zero-downtime deployment"],
    "description": "정상인 서버에만 요청을 보내는 확인"
  },
  {
    "file": "rolling_deploy.gif",
    "frames": 6,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "롤링 배포",
    "keywords": ["롤링 배포", "롤링 업데이트", "rolling", "rolling update", "rolling deployment", "무중단 배포", "zero-downtime deployment", "배포 전략", "로드밸런서", "load balancer", "한 대씩 교체", "v1 v2", "새 버전", "점진 배포"],
    "description": "서버를 한 대씩 바꾸는 배포 방식"
  },
  {
    "file": "bluegreen_deploy.gif",
    "frames": 7,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "블루그린 배포",
    "keywords": ["블루그린 배포", "블루그린", "blue-green", "blue green deployment", "무중단 배포", "zero-downtime deployment", "배포 전략", "롤백", "rollback", "트래픽 전환", "Nginx upstream", "로드밸런서", "load balancer"],
    "description": "두 벌을 두고 한 번에 바꾸는 배포"
  },
  {
    "file": "canary_deploy.gif",
    "frames": 7,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "카나리 배포",
    "keywords": ["카나리 배포", "카나리", "canary", "canary deployment", "canary release", "무중단 배포", "zero-downtime deployment", "배포 전략", "트래픽 비율", "가중치", "weighted", "점진적 배포", "롤백", "rollback", "로드밸런서"],
    "description": "일부 요청부터 새 버전으로 보내는 배포"
  },
  {
    "file": "graceful_shutdown.gif",
    "frames": 5,
    "node": "7-8 로드밸런서로 무중단 배포 구성하기",
    "title": "그레이스풀 셧다운",
    "keywords": ["그레이스풀 셧다운", "graceful shutdown", "SIGTERM", "종료 신호", "드레이닝", "draining", "처리 중인 요청", "무중단 배포", "zero-downtime deployment", "연결 끊김", "로드밸런서"],
    "description": "하던 요청을 마친 뒤 끄는 종료"
  }
];
