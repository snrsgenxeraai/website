import { APPROVED_PRICING } from "./brand";

export type DomainThemeKey =
  | "generative-ai"
  | "devops"
  | "java-full-stack"
  | "python-full-stack"
  | "embedded-systems"
  | "vlsi"
  | "cloud-azure"
  | "cybersecurity"
  | "data-science"
  | "salesforce"
  | "full-stack-web"
  | "iot"
  | "c-systems";

export interface CurriculumItem {
  readonly topic: string;
  readonly desc: string;
}

export interface ProjectItem {
  readonly title: string;
  readonly desc: string;
  readonly stack: readonly string[];
  readonly badge: string;
}

export interface TrackHighlight {
  readonly title: string;
  readonly desc: string;
}

export interface InternshipTrack {
  readonly slug: string;
  readonly number: string;
  readonly tag: string;
  readonly title: string;
  readonly domain: string;
  readonly themeKey: DomainThemeKey;
  readonly category: "ai-data" | "cloud-security" | "fullstack" | "hardware";
  readonly shortDesc: string;
  readonly summary: string;
  readonly duration: string;
  readonly mode: string;
  readonly level: string;
  readonly certificate: string;
  readonly originalFee: string;
  readonly offerFee: string;
  readonly discountLabel: string;
  readonly highlights: readonly TrackHighlight[];
  readonly learningPoints: readonly CurriculumItem[];
  readonly projects: readonly ProjectItem[];
}

export interface CourseProgram {
  readonly slug: string;
  readonly tag: string;
  readonly title: string;
  readonly themeKey: DomainThemeKey;
  readonly shortDesc: string;
  readonly focusAreas: readonly string[];
  readonly originalFee: string;
  readonly offerFee: string;
  readonly discountLabel: string;
}

export interface PlatformPillar {
  readonly number: string;
  readonly badge: string;
  readonly title: string;
  readonly desc: string;
  readonly tags: readonly string[];
}

const I_PRICE = APPROVED_PRICING.internship;
const C_PRICE = APPROVED_PRICING.course;

/**
 * 12 Internship Tracks — every domain has its own distinct visual identity.
 * Approved pricing strictly enforced: ₹4,000 original / ₹2,000 offer.
 * Final Year Projects live separately without any displayed price.
 */
export const INTERNSHIP_TRACKS: readonly InternshipTrack[] = [
  {
    slug: "generative-ai",
    number: "01",
    tag: "GEN AI",
    title: "Generative AI Internship",
    domain: "Generative AI & Machine Learning",
    themeKey: "generative-ai",
    category: "ai-data",
    shortDesc:
      "Build intelligent LLM applications, RAG pipelines, prompt workflows, and practical ML models on real datasets.",
    summary:
      "Dive into modern generative AI architectures, embeddings, vector retrieval, and machine learning pipelines. Train, evaluate, and ship working AI systems with FastAPI and Python.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "LLMs & RAG Workflows", desc: "Build retrieval-augmented assistants with embeddings and prompt evaluation." },
      { title: "Production ML Pipelines", desc: "Train, evaluate, and serialize models with scikit-learn and PyTorch." },
      { title: "Real-World Datasets", desc: "Work on authentic datasets across finance, e-commerce, and healthcare." },
    ],
    learningPoints: [
      { topic: "Python for AI & Numerical Computing", desc: "NumPy arrays, Pandas manipulation, and vectorized computation." },
      { topic: "Machine Learning & Feature Engineering", desc: "Preprocessing, supervised/unsupervised models, and evaluation metrics." },
      { topic: "Deep Learning & Neural Networks", desc: "Forward/backpropagation, transformers overview, and PyTorch basics." },
      { topic: "Generative AI & API Deployment", desc: "Prompt engineering, embeddings, RAG patterns, and FastAPI serving." },
    ],
    projects: [
      { title: "Knowledge-Grounded RAG Assistant", desc: "Document Q&A assistant combining chunked embeddings with citation checks.", stack: ["Python", "Embeddings", "FastAPI"], badge: "Generative AI" },
      { title: "Customer Churn Prediction Engine", desc: "Classification pipeline with probability scores and SHAP explanations.", stack: ["Scikit-Learn", "LightGBM", "SHAP"], badge: "Applied ML" },
    ],
  },
  {
    slug: "devops",
    number: "02",
    tag: "DEVOPS",
    title: "DevOps Internship",
    domain: "CI/CD Pipelines & Cloud Automation",
    themeKey: "devops",
    category: "cloud-security",
    shortDesc:
      "Automate CI/CD delivery pipelines, containerize microservices, and manage infrastructure as code.",
    summary:
      "Bridge development and operations with Linux administration, Docker, Kubernetes orchestration, GitHub Actions, Terraform, and observability dashboards.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Containerization", desc: "Build lean multi-stage Dockerfiles and Docker Compose networks." },
      { title: "Automated CI/CD", desc: "Ship test, build, and deploy pipelines with GitHub Actions." },
      { title: "Kubernetes Orchestration", desc: "Manage pods, services, ingress routing, and rolling updates." },
    ],
    learningPoints: [
      { topic: "Linux & Git Workflows", desc: "Bash scripting, process control, branching, and semantic versioning." },
      { topic: "Docker & Kubernetes", desc: "Containers, Compose, Pods, Deployments, Services, and Helm." },
      { topic: "CI/CD & Infrastructure as Code", desc: "GitHub Actions, Jenkins, Terraform modules, and Ansible." },
      { topic: "Observability & Monitoring", desc: "Prometheus metrics, Grafana dashboards, and alerting." },
    ],
    projects: [
      { title: "Zero-Downtime CI/CD Pipeline", desc: "Automated test, Docker build, and rolling deployment workflow.", stack: ["GitHub Actions", "Docker", "Cloud"], badge: "CI/CD" },
      { title: "Observability & Alerting Stack", desc: "Real-time service metrics and threshold alerts.", stack: ["Prometheus", "Grafana", "Alertmanager"], badge: "Monitoring" },
    ],
  },
  {
    slug: "java-full-stack",
    number: "03",
    tag: "JAVA",
    title: "Java Full Stack Internship",
    domain: "Enterprise Java & Microservices",
    themeKey: "java-full-stack",
    category: "fullstack",
    shortDesc:
      "Develop enterprise applications with Java, Spring Boot, Hibernate, microservices, and React.",
    summary:
      "Master Core Java OOP, Spring Boot REST APIs, Spring Data JPA, Spring Security, microservices fundamentals, and modern React frontends.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Spring Boot Microservices", desc: "Decoupled scalable backend services with Spring Cloud." },
      { title: "Enterprise Persistence", desc: "Spring Data JPA, Hibernate ORM, transactions, and MySQL." },
      { title: "React Integration", desc: "Bind Java REST endpoints to responsive React frontends." },
    ],
    learningPoints: [
      { topic: "Core Java & MySQL", desc: "OOP, Collections, Streams API, ACID transactions, and indexing." },
      { topic: "Spring Boot & JPA", desc: "IoC, REST controllers, validation, entity mapping, and JPQL." },
      { topic: "Spring Security & JWT", desc: "Filter chains, BCrypt encoding, and role-based access." },
      { topic: "Microservices & Testing", desc: "Eureka, API Gateway, JUnit 5, Mockito, Maven, and Docker." },
    ],
    projects: [
      { title: "Enterprise Banking Portal", desc: "Account management, fund transfers, and statement exports.", stack: ["Java", "Spring Boot", "MySQL", "React"], badge: "FinTech App" },
      { title: "Microservices Order Engine", desc: "Independent Product, Order, and Payment services.", stack: ["Spring Cloud", "Eureka", "Docker"], badge: "Microservices" },
    ],
  },
  {
    slug: "python-full-stack",
    number: "04",
    tag: "PYTHON",
    title: "Python Full Stack Internship",
    domain: "Python Web Architecture & APIs",
    themeKey: "python-full-stack",
    category: "fullstack",
    shortDesc:
      "Build scalable web applications with Python, Django, FastAPI, PostgreSQL, and modern frontends.",
    summary:
      "Craft relational databases, high-concurrency APIs with Django REST Framework and FastAPI, authentication layers, and responsive web UIs.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Django & FastAPI", desc: "Full MVC apps and high-performance asynchronous REST APIs." },
      { title: "PostgreSQL Mastery", desc: "Schema normalization, indexing, Django ORM, and SQLAlchemy." },
      { title: "Auth & Security", desc: "JWT, session auth, bcrypt hashing, and CSRF protection." },
    ],
    learningPoints: [
      { topic: "Advanced Python & Frontend", desc: "OOP, decorators, async/await, HTML5, CSS3, and responsive JS." },
      { topic: "Django & DRF", desc: "MVT, migrations, serializers, ViewSets, and API permissions." },
      { topic: "FastAPI & PostgreSQL", desc: "Pydantic validation, OpenAPI docs, joins, and pooling." },
      { topic: "Security & Deployment", desc: "JWT/OAuth2, Dockerizing Python apps, Gunicorn, and Nginx." },
    ],
    projects: [
      { title: "Full-Stack Course & Quiz Platform", desc: "Enrollment, lesson tracking, timed quizzes, and PDF certificates.", stack: ["Django", "PostgreSQL", "JavaScript"], badge: "Full-Stack LMS" },
      { title: "Real-Time Collaborative Task Manager", desc: "Kanban board with WebSockets and role permissions.", stack: ["FastAPI", "WebSockets", "SQLAlchemy"], badge: "Async Web App" },
    ],
  },
  {
    slug: "embedded-systems",
    number: "05",
    tag: "EMBEDDED",
    title: "Embedded Systems Internship",
    domain: "Microcontrollers, PCB & RTOS Firmware",
    themeKey: "embedded-systems",
    category: "hardware",
    shortDesc:
      "Write low-level firmware, bare-metal peripheral drivers, circuit interfaces, and FreeRTOS multitasking systems.",
    summary:
      "Master Embedded C, ARM Cortex-M register-level programming, interrupts, UART/SPI/I2C/CAN drivers, and real-time scheduling with FreeRTOS.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Bare-Metal Programming", desc: "Memory maps, registers, clocks, and bitwise drivers." },
      { title: "FreeRTOS Multitasking", desc: "Deterministic tasks, queues, mutexes, and semaphores." },
      { title: "Serial Protocols", desc: "Driver implementation for UART, SPI, I2C, and CAN bus." },
    ],
    learningPoints: [
      { topic: "Embedded C & ARM Cortex-M", desc: "Pointers, volatile, bitmasks, clock trees, and NVIC interrupts." },
      { topic: "Peripherals & Drivers", desc: "GPIO, timers, PWM, ADC/DAC, and DMA fundamentals." },
      { topic: "Serial Communication", desc: "UART, SPI, I2C, and CAN protocol frame handling." },
      { topic: "FreeRTOS & Debugging", desc: "Preemptive scheduling, JTAG/SWD, logic analyzers, and low-power modes." },
    ],
    projects: [
      { title: "FreeRTOS Multi-Sensor Engine", desc: "Preemptive firmware acquiring multi-sensor telemetry cleanly.", stack: ["ARM Cortex-M", "FreeRTOS", "Embedded C"], badge: "RTOS Firmware" },
      { title: "Bare-Metal Peripheral Driver Suite", desc: "Custom GPIO, UART, and PWM drivers built from datasheet specs.", stack: ["Bare-Metal C", "STM32"], badge: "Bare-Metal" },
    ],
  },
  {
    slug: "vlsi",
    number: "06",
    tag: "VLSI",
    title: "VLSI Internship",
    domain: "Semiconductor Chips & RTL Design",
    themeKey: "vlsi",
    category: "hardware",
    shortDesc:
      "Learn digital IC design, synthesizable Verilog HDL, silicon workflows, testbenches, and FPGA synthesis.",
    summary:
      "Explore semiconductor design from combinational/sequential logic and Verilog HDL through self-checking testbenches and static timing analysis.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Synthesizable Verilog HDL", desc: "Behavioral, dataflow, and structural RTL modeling." },
      { title: "Verification & Testbenches", desc: "Self-checking testbenches and waveform simulation." },
      { title: "FPGA Synthesis", desc: "RTL elaboration, mapping, constraints, and timing slack." },
    ],
    learningPoints: [
      { topic: "Digital Logic & CMOS", desc: "Flip-flops, clocking, setup/hold times, and combinational blocks." },
      { topic: "Verilog HDL & FSM Design", desc: "Mealy/Moore state machines, encoding, and glitch reduction." },
      { topic: "Memory & FIFO Buffers", desc: "Synchronous FIFOs, circular pointers, and dual-port SRAM." },
      { topic: "Testbenches & Timing Analysis", desc: "Assertions, waveform checks, and static timing constraints." },
    ],
    projects: [
      { title: "32-Bit RISC ALU & Datapath", desc: "Arithmetic/logic unit with status flags and hazard handling.", stack: ["Verilog HDL", "ModelSim"], badge: "Processor Design" },
      { title: "Synchronous FIFO Memory Buffer", desc: "Circular FIFO with programmable full/empty flag logic.", stack: ["Verilog HDL", "EDA Tools"], badge: "Memory Subsystem" },
    ],
  },
  {
    slug: "cloud-azure",
    number: "07",
    tag: "AZURE",
    title: "Cloud Azure Internship",
    domain: "Distributed Cloud Infrastructure (Azure)",
    themeKey: "cloud-azure",
    category: "cloud-security",
    shortDesc:
      "Architect, deploy, and scale distributed cloud networks, compute, and serverless services on Microsoft Azure.",
    summary:
      "From Azure Virtual Networks and IAM governance to App Services, Azure Functions, managed SQL, and monitoring alarms, build production-ready cloud architectures.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Azure Core Infrastructure", desc: "Virtual Machines, VNets, load balancing, and Blob Storage." },
      { title: "Serverless & App Service", desc: "Deploy scalable APIs with Azure Functions and App Service." },
      { title: "Identity & Security", desc: "Enforce RBAC, Key Vault secrets, and Azure Monitor telemetry." },
    ],
    learningPoints: [
      { topic: "Cloud Architecture & Compute", desc: "IaaS/PaaS/SaaS, Azure VMs, scale sets, and load balancers." },
      { topic: "Networking & Blob Storage", desc: "VNets, subnets, NSGs, route tables, and storage tiering." },
      { topic: "Entra ID, RBAC & Databases", desc: "Least-privilege policies, Key Vault, and Azure SQL Database." },
      { topic: "Serverless & Observability", desc: "Azure Functions, API Management, Monitor, and cost alerts." },
    ],
    projects: [
      { title: "Azure App Service Full-Stack Deployment", desc: "Secure containerized web app connected to Azure SQL with Key Vault.", stack: ["Azure App Service", "Azure SQL", "Key Vault"], badge: "Enterprise PaaS" },
      { title: "Serverless Document Workflow", desc: "Event-driven processing triggered by Blob Storage uploads.", stack: ["Azure Functions", "Blob Storage", "Monitor"], badge: "Serverless" },
    ],
  },
  {
    slug: "cybersecurity",
    number: "08",
    tag: "SECURITY",
    title: "Cybersecurity Internship",
    domain: "Network Defense & Secure Infrastructure",
    themeKey: "cybersecurity",
    category: "cloud-security",
    shortDesc:
      "Learn network defense, vulnerability assessment, web security fundamentals (OWASP), and incident analysis.",
    summary:
      "Develop practical defensive security instincts across Linux hardening, TCP/IP traffic analysis, OWASP Top 10 testing, identity controls, and log monitoring.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Network Security", desc: "Inspect packet flows, firewalls, TLS, and intrusion signatures." },
      { title: "Web App Hardening", desc: "Identify and remediate OWASP Top 10 vulnerabilities ethically." },
      { title: "Threat Monitoring", desc: "Analyze system logs, alerts, and incident triage playbooks." },
    ],
    learningPoints: [
      { topic: "Security Foundations & Networking", desc: "CIA triad, TCP/IP, DNS, HTTP/TLS, and firewall rules." },
      { topic: "OWASP Top 10 & Secure Coding", desc: "XSS, SQLi, CSRF, SSRF, broken auth, and remediation." },
      { topic: "Reconnaissance & Vulnerability Audits", desc: "Authorized lab scanning, patch tracking, and risk scoring." },
      { topic: "SOC Monitoring & Incident Response", desc: "Log correlation, alert triage, and post-incident reports." },
    ],
    projects: [
      { title: "Web Application Security Audit Report", desc: "Authorized OWASP checklist audit with fixes and verification.", stack: ["OWASP", "HTTP/TLS", "Burp Basics"], badge: "AppSec" },
      { title: "Network Anomaly Detection Lab", desc: "Packet inspection and alert rules for suspicious traffic spikes.", stack: ["Wireshark", "Linux", "Log Analysis"], badge: "Defense" },
    ],
  },
  {
    slug: "data-science",
    number: "09",
    tag: "DATA",
    title: "Data Science Internship",
    domain: "Data Visualization & Predictive Analytics",
    themeKey: "data-science",
    category: "ai-data",
    shortDesc:
      "Transform complex datasets into predictive models, interactive analytics dashboards, and business insights.",
    summary:
      "Master structured querying, exploratory visualization, statistical inference, and machine-learning-driven forecasting for business intelligence.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Advanced SQL & Warehousing", desc: "Complex window functions, CTEs, and relational queries." },
      { title: "Interactive BI Dashboards", desc: "Build automated reporting tools using Streamlit, Plotly, and Power BI." },
      { title: "Hypothesis Testing", desc: "Design A/B experiments and validate statistical significance." },
    ],
    learningPoints: [
      { topic: "Python & Advanced SQL Wrangling", desc: "Aggregations, joins, window functions, and database connectivity." },
      { topic: "Exploratory Data Analysis", desc: "Outliers, correlation matrices, and distributions with Seaborn/Plotly." },
      { topic: "Statistical Inference & Forecasting", desc: "Hypothesis testing, regularized models, and ARIMA time series." },
      { topic: "Data Storytelling & Dashboards", desc: "Executive-ready web dashboards using Streamlit and Plotly Express." },
    ],
    projects: [
      { title: "E-Commerce Revenue & Cohort Analytics", desc: "Customer lifetime value and cohort retention study with interactive charts.", stack: ["SQL", "Pandas", "Plotly", "Streamlit"], badge: "Analytics" },
      { title: "Financial Transaction Fraud Detection", desc: "Anomalous transaction detection using SMOTE and ensemble classifiers.", stack: ["Scikit-Learn", "SMOTE", "Random Forest"], badge: "Risk Modeling" },
    ],
  },
  {
    slug: "salesforce",
    number: "10",
    tag: "CRM",
    title: "Salesforce Internship",
    domain: "Enterprise Cloud CRM & Development",
    themeKey: "salesforce",
    category: "cloud-security",
    shortDesc:
      "Master Salesforce administration, Apex backend logic, and Lightning Web Components.",
    summary:
      "Learn enterprise data modeling, declarative automation with Flow Builder, custom Apex backends, SOQL, and reactive Lightning Web Components.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Admin & Developer Tracks", desc: "Combines administration with Apex and LWC development." },
      { title: "Lightning Web Components", desc: "Build reactive enterprise UI using modern web standards." },
      { title: "Business Automation", desc: "Automate workflows with Flows, Triggers, and REST APIs." },
    ],
    learningPoints: [
      { topic: "Platform & Security Architecture", desc: "Objects, schema, profiles, permission sets, and OWD rules." },
      { topic: "Flows & Apex Programming", desc: "Record/screen flows, OOP Apex, DML, and trigger frameworks." },
      { topic: "SOQL/SOSL & LWC", desc: "Relationship queries, governor limits, wire adapters, and events." },
      { topic: "Async Apex & SFDX", desc: "Batch/Queueable Apex, REST integrations, and VS Code DX." },
    ],
    projects: [
      { title: "Student Admission Portal (LWC)", desc: "Interactive portal for application submission and status tracking.", stack: ["LWC", "Apex", "SLDS"], badge: "Frontend CRM" },
      { title: "Automated Lead Scoring Flow", desc: "Pipeline scoring leads and routing to specialized reps.", stack: ["Flow Builder", "Apex Triggers"], badge: "Automation" },
    ],
  },
  {
    slug: "full-stack-web",
    number: "11",
    tag: "WEB DEV",
    title: "Full Stack Web Internship",
    domain: "Modern Full-Stack Web Engineering",
    themeKey: "full-stack-web",
    category: "fullstack",
    shortDesc:
      "Design and build responsive web apps with React, Node.js, Express, MongoDB/SQL, and modern UI.",
    summary:
      "Take web products from concept to live deployment using TypeScript/JS, React component architecture, Express APIs, databases, and performance audits.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Modern Full-Stack JS", desc: "React frontends paired with Node.js/Express and SQL/NoSQL DBs." },
      { title: "Component-Driven UI", desc: "Accessible, responsive layouts with hooks and Tailwind CSS." },
      { title: "Real-Time APIs", desc: "WebSockets, live updates, and secure REST integrations." },
    ],
    learningPoints: [
      { topic: "Modern JS, TypeScript & CSS", desc: "ES6+, async/await, type safety, Grid/Flexbox, and responsive UI." },
      { topic: "React Architecture", desc: "State, custom hooks, context, and API client patterns." },
      { topic: "Node.js, Express & Databases", desc: "Routing, middleware, MongoDB/Mongoose, and PostgreSQL." },
      { topic: "Auth, SEO & Deployment", desc: "JWT, secure cookies, CORS, Vercel, and Lighthouse optimization." },
    ],
    projects: [
      { title: "Real-Time Workspace & Notes", desc: "Collaborative boards and live indicators via WebSockets.", stack: ["React", "Node.js", "Socket.io", "MongoDB"], badge: "Real-Time App" },
      { title: "SaaS Analytics Dashboard", desc: "Interactive metrics dashboard with role gating and charts.", stack: ["React", "Express", "Tailwind CSS"], badge: "Dashboard" },
    ],
  },
  {
    slug: "iot",
    number: "12",
    tag: "IOT",
    title: "IoT Internship",
    domain: "Internet of Things & Connected Systems",
    themeKey: "iot",
    category: "hardware",
    shortDesc:
      "Connect microcontrollers, sensors, MQTT messaging, and live cloud telemetry dashboards.",
    summary:
      "Program ESP32 and Arduino microcontrollers, acquire sensor telemetry, transmit securely via MQTT, and visualize live hardware streams.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Hardware-to-Cloud", desc: "Stream analog/digital sensor data into live cloud dashboards." },
      { title: "MQTT & Wireless", desc: "Publish-subscribe messaging over Wi-Fi, BLE, and LoRa basics." },
      { title: "Smart Automation", desc: "Trigger relays and edge logic from real sensor thresholds." },
    ],
    learningPoints: [
      { topic: "Embedded C/C++ & MCUs", desc: "ESP32, Arduino IDE, GPIO controls, and memory limits." },
      { topic: "Sensors & Actuators", desc: "Temperature, air quality, ultrasonic, relays, and PWM outputs." },
      { topic: "MQTT & Cloud IoT", desc: "Mosquitto/HiveMQ, QoS levels, ThingSpeak, and AWS IoT Core." },
      { topic: "Security & OTA Updates", desc: "TLS-secured MQTT, token auth, and wireless firmware updates." },
    ],
    projects: [
      { title: "Smart Home Air & Climate Monitor", desc: "Live telemetry dashboard with automated fan relay triggers.", stack: ["ESP32", "DHT22", "MQTT", "C++"], badge: "Smart Home" },
      { title: "Smart Agriculture Telemetry Node", desc: "Soil moisture monitoring with automated irrigation valve control.", stack: ["ESP8266", "Sensors", "Blynk IoT"], badge: "AgriTech" },
    ],
  },
];

/**
 * Career Courses — includes all 3 requested domain-themed courses
 * (Generative AI, Java, Python Full Stack) plus preserved C Programming.
 * Approved pricing strictly enforced: ₹15,000 original / ₹9,999 offer.
 */
export const COURSE_PROGRAMS: readonly CourseProgram[] = [
  {
    slug: "generative-ai-course",
    tag: "GEN AI",
    title: "Generative AI",
    themeKey: "generative-ai",
    shortDesc:
      "Master modern generative AI foundations, neural networks, prompt engineering, RAG systems, and AI application engineering.",
    focusAreas: ["Neural Networks & LLMs", "Prompt Engineering", "RAG & Embeddings", "AI App Deployment"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
  {
    slug: "java-course",
    tag: "JAVA",
    title: "Java",
    themeKey: "java-full-stack",
    shortDesc:
      "Build enterprise-grade software with Core Java, object-oriented architecture, database persistence, Spring Boot, and REST services.",
    focusAreas: ["Core Java & OOP", "Collections & Streams", "Spring Boot & JPA", "REST Services"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
  {
    slug: "python-full-stack-course",
    tag: "PYTHON",
    title: "Python Full Stack",
    themeKey: "python-full-stack",
    shortDesc:
      "Build end-to-end applications covering Python backend development, PostgreSQL integration, RESTful APIs, and modern frontend interfaces.",
    focusAreas: ["Python & Django / FastAPI", "PostgreSQL & ORM", "REST APIs", "Responsive Frontend"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
  {
    slug: "c-programming-course",
    tag: "SYSTEMS",
    title: "C Programming",
    themeKey: "c-systems",
    shortDesc:
      "Master core programming paradigms, structured syntax, pointers, memory allocation, and algorithmic problem-solving in ANSI C.",
    focusAreas: ["Syntax & Control Flow", "Pointers & Memory", "Data Structures", "Problem Solving"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
];

export const PLATFORM_PILLARS: readonly PlatformPillar[] = [
  {
    number: "01",
    badge: "Curriculum",
    title: "Guided Learning",
    desc: "Structured milestone roadmaps that move cleanly from fundamentals to guided labs and working code.",
    tags: ["Milestone Roadmaps", "Guided Drills"],
  },
  {
    number: "02",
    badge: "Execution",
    title: "Hands-On Internship Operations",
    desc: "Real-world tasks and software/hardware projects supported by direct mentor guidance.",
    tags: ["Real Architecture", "Mentor Guidance"],
  },
  {
    number: "03",
    badge: "Insights",
    title: "Progress & Skill Tracking",
    desc: "Structured checkpoints to review progress and strengthen weak technical areas early.",
    tags: ["Checkpoints", "Skill Insights"],
  },
  {
    number: "04",
    badge: "Evaluation",
    title: "Practical Validation",
    desc: "Demonstrate real understanding through code reviews, assessments, and project walkthroughs.",
    tags: ["Proof of Work", "Code Reviews"],
  },
  {
    number: "05",
    badge: "Integrity",
    title: "Structured Participation",
    desc: "Reliable attendance and milestone tracking built for disciplined cohort execution.",
    tags: ["Attendance", "Audit Trail"],
  },
  {
    number: "06",
    badge: "Credentials",
    title: "Verifiable Certificates",
    desc: "Issue certificates documenting completed coursework and evaluated project work.",
    tags: ["Verification ID", "Shareable Record"],
  },
];

export const FINAL_YEAR_PROJECTS = {
  heading: "Have a Project Idea? Let's Build It Together.",
  description:
    "Discuss your final year project requirements, technical guidance and development possibilities with the GENXERAAI team.",
  ctaLabel: "Contact Our Team",
  highlights: [
    "Software, AI/ML, Cloud, IoT, Embedded, and VLSI project domains",
    "Architecture planning, implementation guidance, and code reviews",
    "Academic documentation support and viva defense preparation",
  ],
} as const;
