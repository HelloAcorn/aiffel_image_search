// GIF 목록. 새 GIF를 추가하려면 gifs/ 폴더에 파일을 넣고 여기에 항목을 하나 추가하세요.
window.GIFS = [
  {
    "file": "pattern1_min.gif",
    "node": "6-1 LangGraph",
    "title": "패턴 1: 프롬프트 체이닝",
    "keywords": ["프롬프트 체이닝", "체이닝", "체인", "prompt chaining", "chaining", "chain", "순차", "단계", "직렬", "LLM 호출", "LangGraph", "워크플로", "패턴1"],
    "description": "In → 목표1 → 목표2 → 목표3 → Out. 앞 LLM 호출의 결과가 다음 호출의 입력이 되는 순차 워크플로 (도트 최신판)."
  },
  {
    "file": "pattern2_min.gif",
    "node": "6-1 LangGraph",
    "title": "패턴 2: 라우팅",
    "keywords": ["라우팅", "routing", "router", "라우터", "분류", "classify", "분기", "조건부 엣지", "conditional edge", "용어", "예시", "요약", "LangGraph", "워크플로", "패턴2"],
    "description": "LLM이 요청(\"한 줄로 정리해 줘\")을 읽고 분류한 뒤 용어·예시·요약 중 알맞은 노드 하나로 보낸다 (도트 최신판)."
  },
  {
    "file": "pattern3_parallel.gif",
    "node": "6-1 LangGraph",
    "title": "패턴 3: 병렬화",
    "keywords": ["병렬화", "병렬", "parallelization", "parallel", "동시 실행", "fan-out", "fan-in", "aggregator", "합치기", "서브 에이전트", "subagent", "subgraph", "가장 늦은 노드", "LLM Call", "LangGraph", "워크플로", "패턴3"],
    "description": "LLM Call 1·2·3을 동시에 돌리고 Aggregator가 합친다. 다음 노드는 가장 늦게 끝난 노드(10초)를 기다린다. LLM Call 3 안에서는 문서 검색 → 요약 서브 에이전트가 돈다."
  },
  {
    "file": "pattern4_min.gif",
    "node": "6-1 LangGraph",
    "title": "패턴 4: 오케스트레이터-워커",
    "keywords": ["오케스트레이터", "워커", "오케스트레이터-워커", "orchestrator", "worker", "orchestrator-worker", "Send", "Send API", "동적 분배", "섹션", "synthesize", "종합", "합성", "LangGraph", "워크플로", "패턴4"],
    "description": "Orchestrator가 요청(\"리듀서 자세히 알려 줘\")을 섹션 5개로 나누고, Send로 워커를 섹션 수만큼 띄운 뒤 Synthesize에서 다시 정리한다."
  },
  {
    "file": "orchestrator_vs_parallel_dot.gif",
    "node": "6-1 LangGraph",
    "title": "오케스트레이터-워커 vs 병렬화 비교 (도트)",
    "keywords": ["오케스트레이터", "워커", "병렬화", "병렬", "비교", "차이", "vs", "orchestrator", "worker", "parallel", "parallelization", "Send", "동적", "정적", "LangGraph", "워크플로"],
    "description": "고정된 병렬 브랜치(병렬화)와 실행 중에 워커 수가 정해지는 오케스트레이터-워커를 나란히 비교한다 (도트판)."
  },
  {
    "file": "pattern5_min.gif",
    "node": "6-1 LangGraph",
    "title": "패턴 5: 평가자-최적화자",
    "keywords": ["평가자", "최적화자", "평가자-최적화자", "evaluator", "optimizer", "evaluator-optimizer", "피드백", "루프", "반복", "재시도", "생성", "평가", "PASS", "통과", "불합격", "LangGraph", "워크플로", "패턴5"],
    "description": "생성 → 평가. 불합격이면 다시 생성으로 돌아가고, 통과(PASS)하면 END로 끝나는 피드백 루프 (도트 최신판)."
  },
  {
    "file": "rag-state_edit.gif",
    "node": "6-1 LangGraph",
    "title": "RAG에서 State 예시",
    "keywords": ["RAG", "State", "상태", "스테이트", "리듀서", "reducer", "문서 검색", "retrieve", "웹 검색", "web search", "평가자", "relevance", "관련성", "답변 생성", "re-generate", "재생성", "retry_count", "context", "LangGraph"],
    "description": "질문 → 문서 검색 → 평가자 1 → 답변 생성 → 평가자 2. 노드는 바꿀 칸만 돌려주고 그래프가 State에 합친다. 관련성이 낮으면 다시 생성하고 retry_count를 올린다 (수정판)."
  }
];
