// Every fact on the site lives here. Sources: Abhishek_Kumar_CV.pdf and the
// descriptions of the public repositories at github.com/iamsammy-ak.
// Nothing here is estimated or invented; change a number only if the source changes.

const github = 'https://github.com/iamsammy-ak'

export const person = {
  name: 'Abhishek Kumar',
  brand: ['Abhishek', 'kumar'],
  // The hero role cycles through these, in this order.
  roles: ['Software Engineer', 'AI Engineer', 'Management Engineer'],
  bio: 'I build agentic AI systems: multi-agent orchestration, retrieval, memory and evaluation, each one benchmarked. Computer engineer, now studying Engineering Management at Politecnico di Torino.',
  city: 'Turin, Italy',
  email: 'kumarabhishekk363@gmail.com',
  links: {
    github,
    linkedin: 'https://www.linkedin.com/in/sammy4bhishek/',
    cv: './Abhishek_Kumar_CV.pdf',
  },
}

// Words that drift through the animated background. Only letters, digits and & - + # . / are drawn.
export const flowWords = [
  'AI agents', 'Agentic AI', 'LLM', 'RAG', 'GraphRAG', 'MCP', 'Multi-agent', 'Tool calling', 'Agent memory',
  'Machine learning', 'Deep learning', 'Neural networks', 'Transformers', 'Embeddings', 'Vector search',
  'Fine-tuning', 'Inference', 'Multimodal', 'Computer vision', 'NLP', 'Classification', 'Reranking', 'BM25',
  'Knowledge graphs', 'Semantic cache', 'Guardrails', 'Evals', 'LLM-as-judge', 'Prompt design',
  'Context engineering', 'Orchestration', 'State machines', 'Benchmarks', 'Python', 'Pydantic', 'OpenRouter',
  'Ollama', 'Claude Code', 'spaCy', 'ScrapeGraphAI', 'SQL', 'PostgreSQL', 'SQLite', 'Docker', 'Git',
  'GitHub Actions', 'TypeScript', 'React', 'REST APIs', 'AWS', 'Power BI', 'DAX', 'MATLAB', 'n8n', 'Zapier',
  'C++', 'C#', 'Automation', 'Data pipelines', 'Quant research', 'Backtesting',
]

export const heroStats = [
  { value: '3', label: 'AI hackathon podiums in 2026, two of them first place' },
  { value: '11', label: 'AI-engineering systems built and torn down in one reference architecture' },
  { value: '51', label: 'tools in a single MCP server for Microsoft Project' },
]

export const workStats = [
  { value: '27.5% to 4.3%', label: 'wrong answers, self-correcting RAG against naive RAG on a synthetic benchmark' },
  { value: '200', label: 'real process kills in chaos testing, with zero lost runs and zero duplicates' },
  { value: '1,551', label: 'welding samples classified across thermal video, audio and sensor data' },
]

export const agentSystems = [
  {
    slug: 'typed-multi-agent-swarm',
    name: 'Typed Multi-Agent Swarm',
    kind: 'Multi-agent orchestration',
    summary: 'A supervisor routes work between Researcher, Coder, Executor and Reviewer agents.',
    points: [
      'Typed Pydantic hand-offs between every agent',
      'Majority, weighted and quorum voting, with a security veto',
      'Bounded repair loops and per-run budgets',
      'Evidence-checked debate, sandboxed tests and a seeded benchmark',
    ],
    tech: ['Python', 'Pydantic', 'Multi-agent'],
  },
  {
    slug: 'self-correcting-agentic-rag',
    name: 'Self-Correcting Agentic RAG',
    kind: 'Agentic retrieval',
    summary: 'A retrieval pipeline that checks its own claims and abstains when the evidence is thin.',
    points: [
      'Rewrites queries and retrieves in steps',
      'Verifies every claim against its citation',
      'Cuts wrong answers from 27.5% to 4.3% against naive RAG on a synthetic benchmark',
      'Explicit state machine with a typed trace; runs offline',
    ],
    tech: ['Python', 'RAG', 'Verification'],
  },
  {
    slug: 'ms-project-mcp',
    name: 'Microsoft Project MCP',
    kind: 'Model Context Protocol',
    summary: 'An MCP server that lets an AI agent drive desktop Microsoft Project.',
    points: [
      '51 tools exposed over the Model Context Protocol',
      'Drives the desktop app through COM automation',
      'Covers tasks, WBS, dependencies, resources and calendars',
      'Baselines, earned value and scheduling included',
    ],
    tech: ['Python', 'MCP', 'COM automation'],
  },
  {
    slug: 'durable-agent-state-machine',
    name: 'Durable Agent State Machine',
    kind: 'Agent runtime',
    summary: 'A durable-execution runtime, so agent workflows survive a crash mid-run.',
    points: [
      'Typed state machine on a SQLite event journal, with checkpoints and replay',
      'Leases with fencing tokens and jittered retries',
      'Human approval gates and a transactional outbox',
      'Chaos-tested with 200 real process kills: zero lost runs, zero duplicates',
    ],
    tech: ['Python', 'SQLite', 'Durable execution'],
  },
  {
    slug: 'trajectory-eval-gate',
    name: 'Trajectory Eval Gate',
    kind: 'Agent evaluation',
    summary: 'Grades agent runs step by step and stops regressions before they merge.',
    points: [
      'Step verdicts against golden DAGs',
      'A calibrated LLM-as-judge',
      'pass^k and bootstrap regression detection',
      'A GitHub Action that blocks pull requests that regress',
    ],
    tech: ['Python', 'Evals', 'GitHub Actions'],
  },
  {
    slug: 'three-tier-agent-memory',
    name: 'Three-Tier Agent Memory',
    kind: 'Agent memory',
    summary: 'Long-term memory for LLM agents that knows what to keep and what to forget.',
    points: [
      'Working scratchpad, TextRank-compressed episodes and versioned facts',
      'Supersession, importance scoring and TTL eviction',
      'SQLite persistence; offline-first with optional OpenRouter',
      'Benchmarked against recency and flat vector-store baselines',
    ],
    tech: ['Python', 'SQLite', 'OpenRouter'],
  },
].map(project => ({ ...project, href: `${github}/${project.slug}` }))

export const hackathonBuilds = [
  {
    name: 'Weld AI',
    place: '1st place',
    kind: 'Therness Hackathon, February 2026',
    summary: 'Multimodal machine learning that finds welding defects.',
    points: [
      'Analysed 1,551 welding samples',
      'Three data modalities: thermal video, audio and sensor data',
      'A multi-class classifier covering six defect categories',
    ],
    tech: ['Machine learning', 'Multimodal', 'Classification'],
  },
  {
    name: 'cityX',
    place: '1st place',
    kind: 'LOKI Urban Monitoring Hackathon, October 2026',
    summary: 'A civic intelligence platform that turns street reports into actionable incidents.',
    points: [
      'AI-assisted classification of incoming reports',
      'Geospatial analysis and duplicate detection',
      'Risk-based prioritisation, with privacy safeguards',
    ],
    tech: ['Classification', 'Geospatial', 'Civic tech'],
  },
  {
    name: 'Risk Radar',
    place: '2nd place',
    kind: 'Automation Hackathon, March 2026',
    summary: 'An AI supply-chain risk platform, built in five hours.',
    points: [
      'Supplier intelligence extracted for 1,000+ vendors',
      'ScrapeGraphAI and LLMs for scraping and structuring',
      'Flags geopolitical, weather and logistics risks on cargo routes',
    ],
    tech: ['LLMs', 'ScrapeGraphAI', 'Risk scoring'],
  },
]

export const moreSystems = [
  ['semantic-cache-gateway', 'Semantic Cache Gateway', 'OpenAI-compatible LLM gateway: exact and semantic caching, logistic-regression routing, per-tenant budgets and circuit breakers.'],
  ['graphrag-knowledge-pipeline', 'GraphRAG Knowledge Pipeline', 'Documents into a knowledge graph with Louvain communities; multi-hop answers where every edge cites its source sentence.'],
  ['hybrid-rerank-retrieval', 'Hybrid Rerank Retrieval', 'BM25 from scratch, bge-small dense retrieval, fusion and cross-encoder reranking on CPU, with a BEIR benchmark harness.'],
  ['inter-agent-security-proxy', 'Inter-Agent Security Proxy', 'PII masking, prompt-injection detection, least-privilege tool policies and a hash-chained audit log for multi-agent systems.'],
  ['context-assembler-engine', 'Context Assembler Engine', 'Builds LLM prompts under a hard token budget, with priority allocation and an explain report for every cut.'],
  ['raw-mcp-tool-server', 'Raw MCP Tool Server', 'An MCP server on raw JSON-RPC 2.0 with no SDK: scoped permissions, a filesystem jail and sandboxed Python.'],
  ['ai-architecture-teardown', 'AI Architecture Teardown', 'All eleven systems in one reference architecture, with a cost-per-task model and 16 architecture decision records.'],
  ['mynotebooklm', 'MyNotebookLM', 'A local-first research notebook: chat with PDFs, web pages and YouTube transcripts, with clickable citations.'],
  ['recruitflow-ai', 'RecruitFlow AI', 'A multi-agent recruiting assistant with anonymised CV screening and a human in the loop.'],
  ['supplychainiq', 'SupplyChainIQ', 'Predicts late deliveries, finds bottlenecks and scores supplier risk, with AI-written mitigation briefs.'],
].map(([slug, name, text]) => ({ slug, name, text, href: `${github}/${slug}` }))

export const stackRows = [
  ['Python', 'LLM agents', 'RAG', 'Model Context Protocol', 'Pydantic', 'OpenRouter', 'Ollama', 'Claude Code', 'ScrapeGraphAI', 'spaCy', 'Machine learning', 'LLM evals', 'Prompt design'],
  ['SQL', 'PostgreSQL', 'SQL Server', 'SQLite', 'Docker', 'Git', 'TypeScript', 'React', 'Angular', 'REST APIs', 'C', 'C++', 'C#', 'ASP.NET Core', 'MATLAB', 'AWS', 'Power BI', 'DAX', 'Tableau', 'Excel', 'n8n', 'Zapier', 'JIRA', 'Notion', 'Figma'],
]

export const record = [
  {
    date: 'Sep 2026 to now',
    type: 'Experience',
    title: 'Chief Technology Officer',
    org: 'Workbloom',
    text: 'Lead technology for Workbloom, an expertise-on-demand platform that connects companies with independent professionals. Built its public website and animated landing page.',
  },
  {
    date: 'Oct 2026',
    type: 'Hackathon',
    place: '1st place',
    title: 'LOKI Urban Monitoring Hackathon',
    org: '404: Pothole Not Found',
    text: 'Built cityX, an AI-powered civic intelligence platform with classification, geospatial analysis, duplicate detection and risk-based prioritisation.',
  },
  {
    date: 'Apr to Sep 2026',
    type: 'Internship',
    title: 'Quantitative Finance Trainee',
    org: 'D+A Strategies',
    text: 'A student-led trainee programme on how quantitative research informs trading and investment decisions: market research on financial and macroeconomic data, quantitative analysis with mathematical models, and strategy evaluation through historical backtesting.',
  },
  {
    date: 'Mar 2026',
    type: 'Hackathon',
    place: '2nd place',
    title: 'Automation Hackathon',
    org: 'Risk Radar',
    text: 'An AI supply-chain risk platform built in five hours, extracting supplier intelligence for 1,000+ vendors with ScrapeGraphAI and LLMs.',
  },
  {
    date: 'Feb 2026',
    type: 'Hackathon',
    place: '1st place',
    title: 'Therness Hackathon',
    org: 'Weld AI',
    text: 'Analysed 1,551 welding samples across thermal video, audio and sensor data to detect and classify six defect categories.',
  },
  {
    date: 'Sep 2025 to now',
    type: 'Education',
    title: 'M.Sc. Engineering Management',
    org: 'Politecnico di Torino',
    text: 'Focus on business solutions and finance.',
  },
  {
    date: 'Jan to Jun 2025',
    type: 'Experience',
    title: 'Technical Management Trainee',
    org: 'OpenSky VR Italia',
    text: 'Built a property visualisation platform with React, Angular, RESTful APIs, Matterport and LiDAR. Delivered the MVP in six months with a six-person team and cut presentation time by about 30%.',
  },
  {
    date: 'May to Jul 2024',
    type: 'Volunteer',
    title: 'Logistics Coordinator',
    org: 'Torino 2025 FISU Games',
    text: 'Coordinated logistics across 5+ venues, from pre-event inspections to on-site execution.',
  },
  {
    date: 'Sep 2023 to Dec 2024',
    type: 'Experience',
    title: 'Junior Data Analyst',
    org: 'Fibzio',
    text: 'Queried MS SQL and PostgreSQL and built Power BI dashboards tracking 10+ service metrics. Reporting turnaround down 40%, incidents down 20%, and client training that raised satisfaction by 25%.',
  },
  {
    date: 'Apr 2023 to now',
    type: 'Leadership',
    title: 'President',
    org: 'Politecnico Indian Students Association',
    text: 'Lead planning and initiatives for 1,000+ students. Organised a Red Bull-sponsored chess tournament with 400+ participants.',
  },
  {
    date: 'Nov 2022 to Jun 2023',
    type: 'Experience',
    title: 'Marketing Manager',
    org: 'AIESEC',
    text: 'Led a volunteer team of 10+, coordinating event logistics and tracking campaign performance.',
  },
  {
    date: 'Sep 2022 to Sep 2025',
    type: 'Education',
    title: 'B.Sc. Computer Engineering',
    org: 'Politecnico di Torino',
    text: 'Major in Computer Engineering.',
  },
]

export const certificates = ['McKinsey Forward Program', 'INSIDE LVMH Certificate', 'CS50, Harvard']

export const about = [
  'I’m a computer engineer who builds agentic AI systems: orchestration, retrieval, memory, evaluation, and the tooling that connects a model to real software. Each one ships with a benchmark and a baseline to beat, because I don’t trust a system I can’t measure.',
  'Before agents I worked with data, building Power BI and SQL reporting at Fibzio and then a 3D property platform at OpenSky VR Italia. Today I’m CTO at Workbloom, study Engineering Management at Politecnico di Torino, and lead a community of 1,000+ students as president of its Indian Students Association.',
]

export const skills = [
  {
    title: 'AI agents and LLM systems',
    items: ['Multi-agent orchestration', 'RAG and GraphRAG', 'Agent memory', 'Model Context Protocol', 'Evaluation and LLM-as-judge', 'Prompt design'],
  },
  {
    title: 'Machine learning and data',
    items: ['Multimodal classification', 'Hybrid retrieval and reranking', 'Python', 'SQL', 'Power BI and DAX', 'MATLAB'],
  },
  {
    title: 'Engineering',
    items: ['TypeScript and React', 'REST APIs', 'Docker', 'PostgreSQL and SQLite', 'Git and GitHub Actions', 'C, C++ and C#'],
  },
  {
    title: 'Delivery',
    items: ['Project management', 'Client training', 'Public speaking', 'Market research', 'JIRA, Notion and Figma', 'Hindi, English and basic Italian'],
  },
]

export const principles = [
  { title: 'Measure it', text: 'Every system ships with a seeded benchmark and a baseline. If it can’t be measured, it isn’t finished.' },
  { title: 'Abstain before guessing', text: 'An agent that says “I don’t know” is worth more than one that is confidently wrong.' },
  { title: 'Type the hand-offs', text: 'Agents fail at the seams, so the contracts between them are typed and checked.' },
  { title: 'Keep a human in the loop', text: 'Approval gates wherever a decision carries real consequences.' },
]
