import { APPROVED_PRICING } from "./brand";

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
  readonly category: "ai-data" | "cloud-devops" | "fullstack" | "hardware" | "capstone";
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
  readonly shortDesc: string;
  readonly focusAreas: readonly string[];
  readonly originalFee: string;
  readonly offerFee: string;
  readonly discountLabel: string;
}

export interface WorkshopProgram {
  readonly slug: string;
  readonly tag: string;
  readonly title: string;
  readonly shortDesc: string;
  readonly status: string;
  readonly feeLabel: string;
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
 * Extracted from the original GENXERAAI source (`internship.js`),
 * normalized strictly to approved pricing (₹4,000 original / ₹2,000 offer).
 */
export const INTERNSHIP_TRACKS: readonly InternshipTrack[] = [
  {
    slug: "ai-ml",
    number: "01",
    tag: "AI / ML",
    title: "AI / ML Internship",
    domain: "Artificial Intelligence & Machine Learning",
    category: "ai-data",
    shortDesc:
      "Build intelligent applications using machine learning, artificial intelligence, and real-world datasets.",
    summary:
      "Dive into modern machine learning architectures and applied generative intelligence. Clean data, engineer features, train predictive models, and deploy working AI systems.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Production ML Pipelines", desc: "Train, evaluate, and serialize models with scikit-learn and PyTorch." },
      { title: "Generative AI & LLMs", desc: "Integrate prompt engineering, embeddings, and API-driven agents." },
      { title: "Real-World Datasets", desc: "Work with authentic datasets spanning finance, e-commerce, and healthcare." },
    ],
    learningPoints: [
      { topic: "Python for AI & Numerical Computing", desc: "NumPy arrays, Pandas manipulation, and vectorized computation." },
      { topic: "Data Preprocessing & Feature Engineering", desc: "Handling missing signals, scaling, encoding, and EDA." },
      { topic: "Supervised & Unsupervised Learning", desc: "Regression, trees, XGBoost, K-Means, PCA, and anomaly detection." },
      { topic: "Deep Learning & API Deployment", desc: "Neural networks, PyTorch basics, and FastAPI model serving." },
    ],
    projects: [
      { title: "Sales & Demand Prediction System", desc: "End-to-end regression model forecasting seasonal retail demand.", stack: ["Python", "XGBoost", "Pandas", "Scikit-Learn"], badge: "Predictive Analytics" },
      { title: "Customer Churn Prediction Engine", desc: "Classification pipeline with probability scores and SHAP explanations.", stack: ["Scikit-Learn", "LightGBM", "SHAP", "FastAPI"], badge: "Classification" },
    ],
  },
  {
    slug: "data-science",
    number: "02",
    tag: "DATA",
    title: "Data Science Internship",
    domain: "Data Science & Advanced Analytics",
    category: "ai-data",
    shortDesc:
      "Transform complex datasets into predictive models, exploratory insights, and strategic decisions.",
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
    slug: "cloud",
    number: "03",
    tag: "CLOUD",
    title: "Cloud (Azure / AWS) Internship",
    domain: "Cloud Architecture & Infrastructure",
    category: "cloud-devops",
    shortDesc:
      "Architect, deploy, and scale resilient cloud infrastructures on AWS and Microsoft Azure.",
    summary:
      "From virtual private clouds and identity governance to serverless compute and automated backups, build resilient cloud environments.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Dual Cloud Foundations", desc: "Hands-on labs across both AWS and Microsoft Azure services." },
      { title: "Serverless & Containers", desc: "Deploy stateless compute with AWS Lambda and Azure Functions." },
      { title: "Cloud Security & IAM", desc: "Enforce least-privilege access, encryption, and VPC networking." },
    ],
    learningPoints: [
      { topic: "Cloud Architecture & Compute", desc: "IaaS/PaaS/SaaS, EC2, Azure VMs, auto-scaling, and load balancing." },
      { topic: "Storage & Networking", desc: "S3, Azure Blob, VPCs, subnets, route tables, and security groups." },
      { topic: "IAM & Managed Databases", desc: "RBAC, MFA, RDS, DynamoDB, and Azure SQL Database." },
      { topic: "Serverless & Monitoring", desc: "Lambda, API Gateway, CloudWatch, Azure Monitor, and cost alarms." },
    ],
    projects: [
      { title: "Multi-Tier Scalable Web Infrastructure", desc: "Fault-tolerant architecture with ALB, auto-scaling, and RDS Multi-AZ.", stack: ["AWS VPC", "EC2", "ALB", "RDS"], badge: "High Availability" },
      { title: "Serverless Image Processing Pipeline", desc: "Event-driven thumbnail pipeline triggered on S3 upload.", stack: ["AWS S3", "Lambda", "DynamoDB"], badge: "Serverless" },
    ],
  },
  {
    slug: "devops",
    number: "04",
    tag: "DEVOPS",
    title: "DevOps Internship",
    domain: "Continuous Integration & Deployment",
    category: "cloud-devops",
    shortDesc:
      "Automate CI/CD pipelines, containerize microservices, and manage infrastructure as code.",
    summary:
      "Bridge development and operations with Linux administration, Docker, Kubernetes orchestration, GitHub Actions, Terraform, and observability.",
    duration: "4–8 Weeks",
    mode: "Online / Hybrid",
    level: "Beginner to Advanced",
    certificate: "Verified & Shareable",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "Containerization", desc: "Build lean multi-stage Dockerfiles and container networks." },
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
      { title: "Zero-Downtime CI/CD Pipeline", desc: "Automated test, Docker build, and rolling deployment pipeline.", stack: ["GitHub Actions", "Docker", "AWS EC2"], badge: "CI/CD" },
      { title: "Observability & Alerting Stack", desc: "Real-time service metrics and threshold alerts.", stack: ["Prometheus", "Grafana", "Alertmanager"], badge: "Monitoring" },
    ],
  },
  {
    slug: "salesforce",
    number: "05",
    tag: "CRM",
    title: "Salesforce Internship",
    domain: "Enterprise Cloud CRM & Development",
    category: "cloud-devops",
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
    slug: "python-full-stack",
    number: "06",
    tag: "PYTHON",
    title: "Python Full Stack Internship",
    domain: "Full-Stack Web Development",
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
    slug: "java-full-stack",
    number: "07",
    tag: "JAVA",
    title: "Java Full Stack Internship",
    domain: "Enterprise Java & Microservices",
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
    slug: "full-stack-web",
    number: "08",
    tag: "WEB DEV",
    title: "Full Stack Web Internship",
    domain: "Modern Full-Stack Web Engineering",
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
    number: "09",
    tag: "IOT",
    title: "IoT Internship",
    domain: "Internet of Things & Connected Systems",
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
  {
    slug: "embedded-systems",
    number: "10",
    tag: "SYSTEMS",
    title: "Embedded Systems Internship",
    domain: "Embedded Firmware & Microcontrollers",
    category: "hardware",
    shortDesc:
      "Write low-level firmware, bare-metal peripheral drivers, and FreeRTOS multitasking systems.",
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
    number: "11",
    tag: "HARDWARE",
    title: "VLSI Internship",
    domain: "Very Large Scale Integration & Chip Design",
    category: "hardware",
    shortDesc:
      "Learn digital IC design, synthesizable Verilog HDL, FSMs, testbenches, and FPGA synthesis.",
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
    slug: "final-year-offline",
    number: "12",
    tag: "OFFLINE",
    title: "Final Year Offline Internship",
    domain: "Intensive 3-Month In-Office Capstone",
    category: "capstone",
    shortDesc:
      "In-office Hyderabad capstone internship with mentor guidance, IEEE documentation, and viva prep.",
    summary:
      "Work in-person in our Hyderabad office through agile sprints, code reviews, full capstone execution, IEEE-format documentation, and mock interviews.",
    duration: "3 Months (Offline)",
    mode: "Offline In-Office (Hyderabad)",
    level: "Final Year Capstone",
    certificate: "Verified Project & Internship Credentials",
    originalFee: I_PRICE.originalFormatted,
    offerFee: I_PRICE.offerFormatted,
    discountLabel: I_PRICE.discountLabel,
    highlights: [
      { title: "In-Office Mentorship", desc: "Collaborate face-to-face with mentors on production-style code." },
      { title: "Capstone & IEEE Docs", desc: "Complete major projects with UML diagrams and structured reports." },
      { title: "Viva & Interview Prep", desc: "Mock technical interviews, resume structuring, and code defense." },
    ],
    learningPoints: [
      { topic: "Full SDLC & Agile Sprints", desc: "Architecture docs, standups, branching, and pull-request reviews." },
      { topic: "Major Capstone Execution", desc: "End-to-end multi-tier software or hardware + AI implementation." },
      { topic: "Academic Documentation", desc: "IEEE-formatted project reports, schematics, and presentation decks." },
      { topic: "Defense & Career Readiness", desc: "Live viva rehearsals, mock interviews, and portfolio review." },
    ],
    projects: [
      { title: "Enterprise Management System", desc: "Multi-tier web capstone with CI/CD and structured architecture.", stack: ["React", "Spring / Django", "PostgreSQL", "Docker"], badge: "Major Capstone" },
      { title: "AI + IoT Real-Time Hardware Capstone", desc: "Embedded hardware streaming telemetry to an anomaly model.", stack: ["Embedded", "Python AI", "Cloud IoT"], badge: "Hardware + AI" },
    ],
  },
];

/**
 * Extracted from the original GENXERAAI source (`courses.html`),
 * using approved pricing (₹15,000 original / ₹9,999 offer).
 */
export const COURSE_PROGRAMS: readonly CourseProgram[] = [
  {
    slug: "c-programming",
    tag: "Programming",
    title: "C Programming",
    shortDesc:
      "Master core programming paradigms, structured syntax, pointers, memory allocation, and algorithmic problem-solving in ANSI C.",
    focusAreas: ["Syntax & Control Flow", "Pointers & Memory", "Data Structures", "Problem Solving"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
  {
    slug: "python-full-stack",
    tag: "Full Stack",
    title: "Python Full Stack Development",
    shortDesc:
      "Build end-to-end applications covering Python backend development, relational database integration, RESTful API design, and modern frontend interfaces.",
    focusAreas: ["Python & Django / FastAPI", "PostgreSQL & ORM", "REST APIs", "Responsive Frontend"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
  {
    slug: "java-full-stack",
    tag: "Enterprise",
    title: "Java Full Stack Development",
    shortDesc:
      "Develop scalable software applications using core Java, object-oriented architecture, database persistence, REST services, and responsive web clients.",
    focusAreas: ["Core Java & OOP", "Spring Boot & JPA", "REST Services", "Web Frontend"],
    originalFee: C_PRICE.originalFormatted,
    offerFee: C_PRICE.offerFormatted,
    discountLabel: C_PRICE.discountLabel,
  },
];

/**
 * Extracted from the original GENXERAAI source (`workshops.html`).
 * Marked clearly as free community interest sessions.
 */
export const WORKSHOP_PROGRAMS: readonly WorkshopProgram[] = [
  {
    slug: "programming-fundamentals",
    tag: "Programming",
    title: "Programming Fundamentals & Problem Solving",
    shortDesc:
      "Foundational coding logic, structured problem solving, and algorithmic thinking for beginners and early engineers.",
    status: "Open for Interest",
    feeLabel: "Free (₹0)",
  },
  {
    slug: "modern-web-dev",
    tag: "Web Development",
    title: "Modern Web Development Foundations",
    shortDesc:
      "Practical introduction to responsive layouts, semantic HTML, modern styling, and client-side JavaScript interactivity.",
    status: "Open for Interest",
    feeLabel: "Free (₹0)",
  },
  {
    slug: "intro-ai-ml",
    tag: "Introductory AI / ML",
    title: "Introductory AI & Machine Learning Concepts",
    shortDesc:
      "High-level exploration of core machine learning principles, neural representations, dataset preparation, and modern AI use cases.",
    status: "Open for Interest",
    feeLabel: "Free (₹0)",
  },
];

/**
 * Extracted from the original GENXERAAI source (`platform.html`).
 */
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
