(function () {
  "use strict";

  // --- Styles (scoped with the .ak-chat- prefix so page CSS is untouched) ---
  var style = document.createElement("style");
  style.textContent = `
    .ak-chat {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      font-family: var(--font, 'Inter', -apple-system, BlinkMacSystemFont, sans-serif);
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      color: var(--text-primary, #f1f5f9);
    }
    .ak-chat-toggle {
      background: linear-gradient(135deg, #1e293b, #0f172a);
      color: var(--text-primary, #f1f5f9);
      border: 1px solid var(--border, rgba(148, 163, 184, 0.1));
      border-radius: 50px;
      padding: 12px 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-lg, 0 8px 40px rgba(0, 0, 0, 0.4));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition, 0.3s cubic-bezier(0.4, 0, 0.2, 1));
    }
    .ak-chat-toggle:hover {
      transform: translateY(-1px);
    }
    .ak-chat-box {
      display: none;
      position: fixed;
      bottom: 80px;
      right: 20px;
      z-index: 9999;
      width: 390px;
      max-width: calc(100vw - 32px);
      height: 540px;
      background: linear-gradient(135deg, rgba(26, 34, 52, 0.92), rgba(10, 14, 23, 0.95));
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border, rgba(148, 163, 184, 0.1));
      border-radius: var(--radius-lg, 20px);
      box-shadow: var(--shadow-lg, 0 8px 40px rgba(0, 0, 0, 0.4));
      flex-direction: column;
      overflow: hidden;
      color: var(--text-primary, #f1f5f9);
      animation: ak-chat-in 0.25s ease-out both;
    }
    @keyframes ak-chat-in {
      from { opacity: 0; transform: translateY(8px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .ak-chat-header {
      background: linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(26, 34, 52, 0.95));
      border-bottom: 1px solid var(--border, rgba(148, 163, 184, 0.1));
      padding: 1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ak-chat-eyebrow {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-light, #60a5fa);
    }
    .ak-chat-close {
      background: transparent;
      border: none;
      color: var(--text-secondary, #94a3b8);
      cursor: pointer;
      font-size: 1.25rem;
      line-height: 1;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition, 0.3s cubic-bezier(0.4, 0, 0.2, 1));
    }
    .ak-chat-close:hover {
      color: var(--text-primary, #f1f5f9);
    }
    .ak-chat-window {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .ak-chat-messages {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.875rem;
      line-height: 1.4;
      padding: 1rem;
      background: rgba(10, 14, 23, 0.85);
      color: var(--text-primary, #f1f5f9);
    }
    .ak-chat-messages::-webkit-scrollbar {
      width: 6px;
    }
    .ak-chat-messages::-webkit-scrollbar-track {
      background: transparent;
    }
    .ak-chat-messages::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.3);
      border-radius: 3px;
    }
    .ak-chat-messages::-webkit-scrollbar-thumb:hover {
      background: rgba(148, 163, 184, 0.5);
    }
    .ak-chat-messages {
      scrollbar-width: thin;
      scrollbar-color: rgba(148, 163, 184, 0.4) transparent;
    }
    .ak-chat-message {
      padding: 0.5rem 0.75rem;
      border-radius: var(--radius, 12px);
      max-width: 82%;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .ak-chat-message--loading {
      font-style: italic;
      color: var(--text-muted, #64748b);
      align-self: flex-start;
    }
    .ak-chat-message--reply {
      background: rgba(59, 130, 246, 0.15);
      color: var(--text-primary, #f1f5f9);
      align-self: flex-start;
    }
    .ak-chat-message--error {
      color: #f87171;
      font-weight: 500;
      align-self: flex-start;
    }
    .ak-chat-message--user {
      align-self: flex-end;
      background: rgba(59, 130, 246, 0.25);
      color: var(--text-primary, #f1f5f9);
    }
    .ak-chat-message--bot {
      align-self: flex-start;
      background: rgba(148, 163, 184, 0.1);
      color: var(--text-primary, #f1f5f9);
    }
    .ak-chat-turnstile {
      padding: 0;
      background: #1a2234;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      width: 64px;
      min-width: 64px;
      max-width: 64px;
      height: 64px;
      box-sizing: border-box;
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 10px;
      overflow: hidden;
      position: relative;
    }
    .ak-chat-turnstile iframe {
      width: 56px;
      max-width: 56px;
      overflow: hidden;
    }
    .ak-chat-turnstile-wrap {
      position: relative;
      overflow: visible;
      display: inline-flex;
      flex: 0 0 auto;
    }
    .ak-chat-turnstile-tooltip {
      display: none;
      position: absolute;
      bottom: calc(100% + 8px);
      right: 0;
      background: linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(26, 34, 52, 0.95));
      color: var(--text-primary, #f1f5f9);
      border: 1px solid rgba(148, 163, 184, 0.2);
      padding: 6px 10px;
      border-radius: 8px;
      font-size: 0.75rem;
      font-weight: 600;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      white-space: nowrap;
      z-index: 10000;
      transition: opacity 0.2s ease-out;
    }
    .ak-chat-turnstile-wrap[data-verified="false"]:hover .ak-chat-turnstile-tooltip,
    .ak-chat-turnstile-wrap[data-verified="false"]:focus-within .ak-chat-turnstile-tooltip {
      display: block;
      animation: ak-chat-tooltip-in 0.2s ease-out;
    }
    .ak-chat-turnstile-tooltip.ak-tooltip-visible {
      display: block;
      animation: ak-chat-tooltip-in 0.2s ease-out;
    }
    .ak-chat-turnstile-wrap[data-verified="true"] .ak-chat-turnstile-tooltip {
      display: none;
    }
    @keyframes ak-chat-tooltip-in {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .ak-chat-form {
      display: flex;
      align-items: stretch;
      border-top: 1px solid var(--border, rgba(148, 163, 184, 0.1));
      padding: 12px;
      background: rgba(17, 24, 39, 0.9);
      gap: 8px;
    }
    .ak-chat-input {
      flex: 1;
      min-width: 0;
      width: auto;
      height: 64px;
      box-sizing: border-box;
      resize: none;
      border: 1px solid var(--border, rgba(148, 163, 184, 0.1));
      border-radius: var(--radius, 12px);
      padding: 12px;
      font-size: 0.875rem;
      color: var(--text-primary, #f1f5f9);
      background: var(--bg-card, #1a2234);
      outline: none;
      transition: var(--transition, 0.3s cubic-bezier(0.4, 0, 0.2, 1));
    }
    .ak-chat-input:disabled {
      background: var(--bg-secondary, #111827);
      cursor: not-allowed;
      opacity: 0.7;
    }
    .ak-chat-input:focus-visible {
      outline: none;
      border-color: var(--accent-light, #60a5fa);
      box-shadow: 0 0 0 2px var(--accent-glow, rgba(59, 130, 246, 0.15));
    }
    .ak-chat-send {
      background: linear-gradient(135deg, #3b82f6, #6366f1);
      color: #ffffff;
      border: none;
      border-radius: 10px;
      padding: 0 1rem;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.875rem;
      flex: 0 0 auto;
      width: 76px;
      min-width: 76px;
      height: 64px;
      transition: var(--transition, 0.3s cubic-bezier(0.4, 0, 0.2, 1));
    }
    .ak-chat-send:disabled {
      background: rgba(59, 130, 246, 0.4);
      cursor: not-allowed;
      opacity: 0.6;
    }
    .ak-chat-toggle:focus-visible,
    .ak-chat-close:focus-visible,
    .ak-chat-send:focus-visible {
      outline: 2px solid var(--accent-light, #60a5fa);
      outline-offset: 2px;
    }
    @media (max-width: 520px) {
      .ak-chat-box {
        height: 70vh;
        max-height: calc(100vh - 100px);
      }
    }
    @media (max-width: 640px) {
      .ak-chat-form {
        flex-wrap: wrap;
      }
      .ak-chat-turnstile {
        flex-basis: 100%;
        min-width: 0;
        min-height: 0;
      }
    }
`;
  document.head.appendChild(style);

  // --- Turnstile configuration (matches ChatWidget.tsx exactly) ---
  var turnstileSitekey = "0x4AAAAAAGwl-ZgL-Axh0nz9";
  var turnstileAction = "chat";

  // --- DOM construction ---
  var root = document.createElement("div");
  root.className = "ak-chat";

  var toggle = document.createElement("button");
  toggle.className = "ak-chat-toggle";
  toggle.setAttribute("aria-label", "Open assistant chat");
  toggle.textContent = "Ask AI";

  var box = document.createElement("div");
  box.className = "ak-chat-box";

  var header = document.createElement("div");
  header.className = "ak-chat-header";
  var eyebrow = document.createElement("span");
  eyebrow.className = "ak-chat-eyebrow";
  eyebrow.textContent = "Site Assistant";
  var closeBtn = document.createElement("button");
  closeBtn.className = "ak-chat-close";
  closeBtn.setAttribute("aria-label", "Close chat");
  closeBtn.textContent = "✕";
  header.appendChild(eyebrow);
  header.appendChild(closeBtn);

  var windowEl = document.createElement("div");
  windowEl.className = "ak-chat-window";

  var messages = document.createElement("div");
  messages.className = "ak-chat-messages";

  var form = document.createElement("form");
  form.className = "ak-chat-form";

  var input = document.createElement("input");
  input.className = "ak-chat-input";
  input.type = "text";
  input.placeholder = "Ask about AI, cloud, or projects...";
  input.setAttribute("aria-label", "Message");

  var turnstileEl = document.createElement("div");
  turnstileEl.className = "ak-chat-turnstile";
  turnstileEl.id = "ai-chat-turnstile";

  // Outer non-clipping wrapper for the Turnstile tile + tooltip.
  var turnstileWrap = document.createElement("div");
  turnstileWrap.className = "ak-chat-turnstile-wrap";
  turnstileWrap.setAttribute("data-verified", "false");

  var turnstileTooltip = document.createElement("div");
  turnstileTooltip.className = "ak-chat-turnstile-tooltip";
  turnstileTooltip.textContent = "Tick to verify";

  turnstileWrap.appendChild(turnstileEl);
  turnstileWrap.appendChild(turnstileTooltip);

  var sendBtn = document.createElement("button");
  sendBtn.className = "ak-chat-send";
  sendBtn.type = "submit";
  sendBtn.textContent = "Send";

  form.appendChild(input);
  form.appendChild(turnstileWrap);
  form.appendChild(sendBtn);

  windowEl.appendChild(messages);
  windowEl.appendChild(form);

  box.appendChild(header);
  box.appendChild(windowEl);

  root.appendChild(toggle);
  root.appendChild(box);
  document.body.appendChild(root);

  // Greeting message (matches the site assistant reference).
  addMessage(
    "Hi! Ask me anything about this website or any general topic.",
    "ak-chat-message--bot",
  );

  // --- Helpers ---
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderInlineMarkdown(line) {
    return line
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(
        /\[([^\]]+)\]\(([^)\s]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
      );
  }

  function renderMarkdownToHtml(text) {
    var lines = String(text).split("\n");
    var html = "";
    var inList = false;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var trimmed = line.trim();
      if (/^-\s+/.test(trimmed)) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html +=
          "<li>" +
          renderInlineMarkdown(escapeHtml(trimmed.replace(/^-\s+/, ""))) +
          "</li>";
      } else {
        if (inList && trimmed.length > 0) {
          html += "</ul>";
          inList = false;
        }
        if (trimmed.length > 0) {
          html += renderInlineMarkdown(escapeHtml(trimmed)) + "<br>";
        }
      }
    }
    if (inList) html += "</ul>";
    return html;
  }

  function setBotMessageContent(div, text) {
    div.innerHTML = renderMarkdownToHtml(text);
  }

  function addMessage(text, className) {
    var div = document.createElement("div");
    div.className = "ak-chat-message " + className;
    if (className && className.indexOf("--bot") !== -1) {
      div.innerHTML = renderMarkdownToHtml(text);
    } else {
      div.textContent = text;
    }
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  // --- Knowledge base (SITE_KNOWLEDGE.md / llms.txt) ---
  var knowledgeText = null;

  // Fallback: embed the published knowledge base (llms.txt / SITE_KNOWLEDGE.md)
  // so grounding also works when fetch() of the knowledge base is unavailable (e.g. file://).
  var KNOWLEDGE_EMBEDDED =
    "# SITE_KNOWLEDGE: Antony Britto C J Portfolio\n\n> Official knowledge base for https://www.brittocj.com. Ground all answers strictly in the published facts below.\n\n## 1. Profile Summary\n\n- **Subject:** Antony Britto C J, an AI Solutions and Cloud Architect based in Kochi, Kerala, India.\n- **Experience:** Over 27 years in IT, including 14+ years in cloud systems and 6+ years building enterprise AI solutions.\n- **Key Metrics:** Migrated 260+ production workloads and cut compute spending by 40\u201360% via FinOps.\n- **Contact:** +91 80505 82288, LinkedIn (`https://linkedin.com`), and the site contact form (`/#contact`).\n\n---\n\n## 2. Site Sections & Content\n\n### About (`/#about`)\n\n- Designs production AI ecosystems, RAG pipelines, and multi-cloud platforms across AWS, Azure, GCP, and OCI.\n- Leads engineering teams of 5\u20138 people using Infrastructure as Code, GitOps, and DevSecOps.\n\n### Expertise (`/#expertise`)\n\n- **AI & MLOps:** Builds agentic workflows, model serving, and evaluation pipelines using LangChain, LlamaIndex, PyTorch, MLflow, Rasa, and Ollama.\n- **Cloud & Containers:** Manages Kubernetes, Docker, OpenShift, and ArgoCD across major cloud providers.\n- **Automation & Telemetry:** Uses Terraform, Ansible, GitHub Actions, OpenTelemetry, Prometheus, and Grafana.\n- **Code & Data:** Works across Python, Go, TypeScript, FastAPI, React, PostgreSQL (`pgvector`), Neo4j, Redis, and Kafka.\n\n### Career History (`/#experience`)\n\n- **Lead Solutions Architect** at VF Interactive, Kochi (2016\u2013Present): Directs open-source AI (Ollama, MCP), Rasa chatbots, and multi-cloud modernization.\n- **AI Solutions Architect** at NTT Emerio, Singapore (2015\u20132016): Cut infrastructure provisioning times by 40% via automated pipelines.\n- **Earlier Roles (1999\u20132015):** Progressed from technical support and system administration in Kochi to Linux/AWS DevOps engineering at Manorama Online and IBM India.\n\n### Featured Projects (`/#projects`)\n\n- **Sovereign Edge Cloud:** Edge computing setup ensuring strict data residency and compliance.\n- **Agentic DevOps Platform:** Automates deployment operations using autonomous AI agents.\n- **Enterprise AI Chatbot:** Combines Rasa, LangChain, and RAG for internal knowledge search.\n- _Additional Initiatives:_ Also covers a multi-cloud marketplace, a 200+ server cloud migration, and enterprise Kubernetes modernization.\n\n### Credentials (`/#certifications`)\n\n- **Education:** AMIETE (B.Tech equivalent) in Computer Science & Engineering, plus a Diploma in Electronics and Computer Hardware.\n- **Certifications:** Holds 7 credentials across IBM SkillsBuild (2026), Google Cloud Gemini/Imagen (2025), and AWS Partner tracks (2021).\n\n### Blog & Contact (`/blog`, `/#contact`)\n\n- Includes a blog navigation section and an interactive inquiry form (Name, Email, Message) for consulting or leadership opportunities.\n\n---\n\n## 3. AI Assistant Guardrails\n\n- Direct visitors to the relevant section anchor (e.g., `/#projects` or `/#contact`) when answering questions.\n- Note that the site hides the raw email address behind email protection; direct users to the `/#contact` form, phone number, or LinkedIn profile instead.\n- Do not invent consulting rates, availability windows, or unlisted projects.\n\n---\n\n## Blog & Insights (`/blog/`)\n- **Index URL:** https://brittocj.com/blog/\n- **Total Published Articles:** 71\n- **Articles Directory:**\n  - **[My Vision for the Future of Agentic AI in India](https://brittocj.com/blog/agentic-ai-in-india/)**: Antony Britto C J's thoughts on Agentic AI in India and its impact on healthcare, education, governance, and agriculture.\n  - **[AI Agents & Automation: n8n, WhatsApp WAHA, LangChain, and Advanced Patterns](https://brittocj.com/blog/ai-agents-automation/)**: Building AI agents with n8n, WhatsApp WAHA, LangChain, AutoGen, CrewAI. Advanced patterns: multi-agent workflows, RAG, tool calling, memory, evaluation, and production deployment.\n  - **[AI Agents Setup: Best Open-Source & Paid Models with 3 Detailed Scenarios](https://brittocj.com/blog/ai-agents-setup-models/)**: A detailed guide to setting up AI agents in 2026: choosing the best open-source and paid models, three end-to-end agent setups (RAG support agent, multi-agent research crew, local offline agent), latest advancements, and production best practices.\n  - **[Comparing AI Ecosystems: AWS vs Azure vs GCP vs OCI](https://brittocj.com/blog/ai-cloud-ecosystem-comparison/)**: Comprehensive comparison of AI ecosystems across AWS, Azure, GCP, and OCI. Covers model hubs, MLOps platforms, prebuilt APIs, and enterprise AI assistants with production use cases and architectural guidance.\n  - **[HTML, CSS & JavaScript Vocabulary for AI: Prompts That Build & Fix Websites](https://brittocj.com/blog/ai-prompts-html-css-js/)**: A detailed guide to the HTML, CSS, and JavaScript vocabulary you need to write excellent AI prompts for building and fixing websites \u2014 with copy-paste prompt templates for layout bugs, UI issues, accessibility, and JavaScript errors.\n  - **[API Governance at Scale: Building Production-Ready APIs in the AI-Driven SDLC](https://brittocj.com/blog/api-governance-at-scale/)**: API governance at scale for AI-driven SDLC: contract-first design, OpenAPI, testing, CI/CD, security, versioning, observability, and metrics.\n  - **[Bash Shell Scripting: The 5-Minute Ready Reckoner](https://brittocj.com/blog/bash-shell-scripting/)**: Bash shell scripting ready reckoner covering essentials, commands, control structures, functions, error handling, and a comparison across Linux, Unix, and Windows.\n  - **[Building Internal Developer Platforms (IDP)](https://brittocj.com/blog/building-internal-developer-platforms/)**: Creating self-service infrastructure and standardized deployment platforms that empower development teams.\n  - **[Cloud Cost Optimization: Beyond Just Shutting Down Resources](https://brittocj.com/blog/cloud-cost-optimization/)**: Strategic approaches to FinOps, reserved instances, and building cost-conscious cloud cultures.\n  - **[Cloud Disaster Recovery Services Comparison: AWS vs Azure vs GCP vs OCI](https://brittocj.com/blog/cloud-disaster-recovery-comparison/)**: Compare cloud disaster recovery services across AWS, Azure, GCP, and OCI: DR strategies, RTO/RPO, services, pricing, and implementation patterns.\n  - **[Cloud Migration 7 R's Strategy: Complete Decision Framework](https://brittocj.com/blog/cloud-migration-7-rs/)**: Cloud migration 7 R's strategy: Rehost, Replatform, Repurchase, Refactor, Retire, Retain, Relocate. Decision framework, cost analysis, and migration patterns.\n  - **[Understanding Cloud Networking: VPCs, Subnets, and Routing](https://brittocj.com/blog/cloud-networking-vpcs/)**: Network architecture patterns, VPC design, and connectivity between cloud and on-premises.\n  - **[Cloud Services Comparison: AWS vs Azure vs GCP vs OCI](https://brittocj.com/blog/cloud-services-comparison/)**: Side-by-side comparison of AWS, Azure, GCP, and OCI cloud services: compute, Kubernetes, storage, databases, networking, identity, security, and more.\n  - **[Compliance as Code: Automating Governance and Audits](https://brittocj.com/blog/compliance-as-code/)**: Policy as Code, automated compliance checks, and maintaining audit trails.\n  - **[Contributing to Open Source: A Guide for Cloud Engineers](https://brittocj.com/blog/contributing-open-source/)**: Finding the right projects, making meaningful contributions, and building community.\n  - **[Data Pipelines and ETL: Modern Approaches](https://brittocj.com/blog/data-pipelines-etl/)**: Stream processing, batch processing, data warehousing, and real-time analytics.\n  - **[Building a DevOps Culture: Beyond Tools and Automation](https://brittocj.com/blog/devops-culture-beyond-tools/)**: Organizational change, breaking silos, and fostering shared responsibility for production.\n  - **[DevOps Ready Reckoner: Essential Cheat Sheets](https://brittocj.com/blog/devops-ready-reckoner/)**: DevOps ready reckoner: cheat sheets for Terraform, Kubernetes, kubectl, K3s, Docker, Docker Compose, Helm, Ansible, Git, and CI/CD.\n  - **[Edge Computing and the Future of Sovereign Infrastructure](https://brittocj.com/blog/edge-computing-sovereign-infrastructure/)**: Distributed computing at the edge, data residency, and building sovereign cloud appliances.\n  - **[Enterprise Linux Services: Essential Services Every Administrator Should Know](https://brittocj.com/blog/enterprise-linux-services/)**: Essential enterprise Linux services including SSH, SFTP, NFS, SMB, HTTP, DNS, LDAP, rsync, chrony, logging, and firewall management (UFW, firewalld, nftables) for Linux administrators.\n  - **[<span class=\"google-us-gradient\">The Enterprise Production Stack:</span> Essential Tools for Secure, Reliable Windows and Linux Workloads](https://brittocj.com/blog/enterprise-production-stack/)**: Enterprise production stack: identity, email security, endpoint protection, networking, monitoring, observability, backup, automation and incident response for Windows and Linux workloads.\n  - **[Entropy and Eternal Energy: A Thermodynamic Necessity for One Transcendent\n      God](https://brittocj.com/blog/entropy-eternal-energy/)**: How the second law of thermodynamics, the arrow of time, and the need for eternal non-entropic energy imply a transcendent God identified across the Vedas, Bible, and Qur'an.\n  - **[Ethical Hacking (CEH): Reconnaissance, Scanning, Exploitation & Cryptography](https://brittocj.com/blog/ethical-hacking-ceh/)**: Comprehensive guide to Ethical Hacking and CEH: reconnaissance, scanning, system and web hacking, malware threats, social engineering, SQL injection, and cryptography across the 20 CEH security domains. Covers Kali, BlackArch, OS configuration, and security career roles.\n  - **[Event-Driven Architecture and Its Architectural Cousins](https://brittocj.com/blog/event-driven-architecture-patterns/)**: A comprehensive technical guide to Event-Driven Architecture (EDA) and how it relates to structural patterns (Modular Monolith, SOA, Serverless, Microkernel, Micro Frontends) and operational patterns (Pipe-and-Filter, Space-Based, Actor Model, CQRS & Event Sourcing).\n  - **[From Python to Production AI Agents: A Complete Guide to Modern AI Engineering](https://brittocj.com/blog/from-python-to-production-ai-agents/)**: A complete, narrative guide to modern AI engineering that weaves all 22 essential topics \u2014 from Python, math, and Transformers to agents, LangGraph, MCP, RAG, production, security, MLOps, and fine-tuning \u2014 into one cohesive story of building real AI systems.\n  - **[From SQL to Vector Databases: Understanding the Modern Database Landscape](https://brittocj.com/blog/from-sql-to-vector-databases/)**: A practical overview of the database landscape evolution from SQL to NoSQL, distributed databases, time-series, graph, and vector databases - with architecture diagrams, example commands, and cloud comparisons.\n  - **[GitHub, Gitflow and Production-Ready Best Practices](https://brittocj.com/blog/git-github-gitflow-best-practices/)**: Git, GitHub and Gitflow best practices: branching strategies, CI/CD, security, releases, semantic versioning, monorepos, and a production-ready delivery workflow.\n  - **[GitHub Actions vs Bitbucket Pipelines vs GitLab CI/CD](https://brittocj.com/blog/github-actions-bitbucket-pipelines-gitlab-ci-cd/)**: GitHub Actions vs Bitbucket Pipelines vs GitLab CI/CD: a production-ready CI/CD guide covering pipelines, security, deployment strategies, runners and platform selection.\n  - **[GitOps: Declarative Infrastructure for Modern Teams](https://brittocj.com/blog/gitops-declarative-infrastructure/)**: How GitOps principles enable consistent, auditable, and automated infrastructure deployments at scale.\n  - **[Green Cloud: Sustainable Computing and Carbon-Aware Architectures](https://brittocj.com/blog/green-cloud-sustainable-computing/)**: Building environmentally responsible infrastructure, energy-efficient operations, and sustainability metrics.\n  - **[Growing Your Cloud Engineering Career: Skills and Mindset](https://brittocj.com/blog/growing-cloud-career/)**: Continuous learning, certifications, building a strong professional network, and thought leadership.\n  - **[IaC Best Practices: Terraform, CloudFormation, and Beyond](https://brittocj.com/blog/iac-best-practices/)**: State management, modularity, testing, and CI/CD integration for infrastructure code.\n  - **[Jira Best Practices: Agile Workflow, Scrum and Kanban](https://brittocj.com/blog/jira-best-practices-workflow-agile-scrum-kanban/)**: Jira best practices: Agile workflow, Scrum and Kanban guidance, issue types, customization, automation, and reporting strategies for effective team collaboration.\n  - **[Kubernetes Networking: Understanding CNI Plugins](https://brittocj.com/blog/kubernetes-networking-cni/)**: Deep dive into Container Networking Interface, overlay networks, and service mesh considerations.\n  - **[Leading Technical Teams: From IC to a Practice Lead](https://brittocj.com/blog/leading-technical-teams/)**: Transitioning roles, mentoring, delegation, and building high-performing teams.\n  - **[LeetCode Algorithm Patterns: Complete Reference Guide](https://brittocj.com/blog/leetcode-algorithm-patterns/)**: LeetCode-style algorithm patterns: sliding window, two pointers, binary search, DFS/BFS, dynamic programming, backtracking, heap, trie, and graph algorithms with Python solutions.\n  - **[Linux Fundamentals: The Foundation Every Cloud Engineer Needs](https://brittocj.com/blog/linux-fundamentals/)**: Linux fundamentals for cloud engineers: distributions, filesystem hierarchy, permissions, processes, networking, and the four commands that unlock any Linux system.\n  - **[Linux Networking in 2026: RHEL vs SUSE vs Ubuntu, CIDR and Real-World Troubleshooting](https://brittocj.com/blog/linux-networking-2026/)**: Linux networking configuration across RHEL, SUSE, Ubuntu, plus CIDR notation and real-world troubleshooting workflows for enterprise administrators.\n  - **[Linux Security Hardening: A Practical Enterprise Guide for Linux Administrators](https://brittocj.com/blog/linux-security-hardening/)**: Practical Linux security hardening guide for enterprise administrators: assessment, patching, SSH hardening, sudo, firewalls, SELinux/AppArmor, auditing, logging, CIS benchmarks and file integrity monitoring.\n  - **[Linux Security Hardening Commands Cheat Sheet: RHEL, SLES and Ubuntu](https://brittocj.com/blog/linux-security-hardening-cheat-sheet/)**: Linux security hardening commands cheat sheet for RHEL, SLES and Ubuntu: inventory, patching, SSH, UFW/firewalld, SELinux/AppArmor, permissions, auditd, AIDE, Lynis and CIS-style baseline checks.\n  - **[Local Ollama + OpenCode Setup: A Clear Step-by-Step Guide (2026)](https://brittocj.com/blog/local-ollama-opencode-setup/)**: A clear, step-by-step guide to running a fully local AI coding agent with Ollama and OpenCode: install, pull a model, fix the 64k context window, configure, verify, and best practices.\n  - **[The Mahabharata as the Human Body: A Biomedical Allegory of Jaya](https://brittocj.com/blog/mahabharata-human-body/)**: How the Mahabharata, originally called Jaya (Victory), serves as a cosmic allegory for the human body - mapping immunology, oncology, and cellular biology onto the Kurukshetra war.\n  - **[Microservices Architecture on Amazon EKS](https://brittocj.com/blog/microservices-on-aws-eks/)**: Reference architecture for microservices on Amazon EKS with ALB, ECR, and managed AWS services.\n  - **[Microservices Architecture on Azure Kubernetes Service](https://brittocj.com/blog/microservices-on-azure-aks/)**: Production AKS reference architecture with ingress, Azure DevOps, and managed Azure data services.\n  - **[Microservices Architecture on Google Kubernetes Engine](https://brittocj.com/blog/microservices-on-gcp-gke/)**: GKE microservices reference architecture with Cloud Load Balancing, Artifact Registry, and managed GCP services.\n  - **[Microservices Architecture on Oracle Kubernetes Engine](https://brittocj.com/blog/microservices-on-oci-oke/)**: OKE microservices reference architecture with OCI Load Balancer, OCIR, and Autonomous Database.\n  - **[MLOps: Operationalizing Machine Learning Models](https://brittocj.com/blog/mlops-operationalizing-models/)**: Model training, validation, deployment, monitoring, and continuous improvement cycles.\n  - **[Modern API Architectures: REST, GraphQL, gRPC, WebSockets, Webhooks and Beyond](https://brittocj.com/blog/modern-api-architectures/)**: An engineer's guide to API communication patterns: WebTransport, GraphQL, gRPC, WebSockets, Webhooks, REST, ORM, integration, microservices, and monorepos.\n  - **[From Monolith to Microservices: A Pragmatic Migration Strategy](https://brittocj.com/blog/monolith-to-microservices/)**: Planning and executing microservices adoption without the operational chaos.\n  - **[Designing Multi-Cloud Strategies for Enterprise Scale](https://brittocj.com/blog/multi-cloud-strategies/)**: Best practices for building resilient, cost-effective multi-cloud architectures across AWS, Azure, GCP, and OCI.\n  - **[Nginx Production Best Practices: Security, Performance, High Availability and Operations](https://brittocj.com/blog/nginx-production-best-practices/)**: Production-ready Nginx hardening and operations: secure TLS, reverse proxy config, rate limits, worker tuning, WebSockets, logging, high availability, and a full deployment checklist.\n  - **[Observability vs. Monitoring: Why the Distinction Matters](https://brittocj.com/blog/observability-vs-monitoring/)**: Understanding logs, metrics, traces, and how to build truly observable systems.\n  - **[On-Call Excellence: Building Effective Incident Response](https://brittocj.com/blog/on-call-excellence/)**: Runbooks, blameless postmortems, and creating sustainable on-call rotations.\n  - **[The Day I Legally Owned google.us for a Short Time](https://brittocj.com/blog/owning-google-us/)**: How ethical cybersecurity reconnaissance led to briefly registering google.us in 2015, and what it taught me about domain lifecycle management.\n  - **[Performance Optimization: From Application to Infrastructure](https://brittocj.com/blog/performance-optimization/)**: Profiling, bottleneck identification, and scaling strategies at each layer.\n  - **[Python Backend Cheatsheet: Django, DRF, FastAPI, and Flask](https://brittocj.com/blog/python-backend/)**: Python backend web development: Django, Django REST Framework, FastAPI, and Flask. Architecture, patterns, async/sync tradeoffs, authentication, deployment, cheatsheet, and framework comparison.\n  - **[React Fundamentals and Cheatsheet: Architecture, Patterns, and Comparison with Angular, Vue, Svelte](https://brittocj.com/blog/react-fundamentals/)**: React fundamentals, architecture, component patterns, state management, hooks, routing, data fetching, tooling, a practical cheatsheet, and comparison with Angular, Vue, and Svelte.\n  - **[RTO and RPO: Planning for Business Continuity](https://brittocj.com/blog/rto-rpo-business-continuity/)**: Designing resilient architectures with recovery time and recovery point objectives in mind.\n  - **[Building Scalable ML Pipelines in the AI Era](https://brittocj.com/blog/scalable-ml-pipelines/)**: Comprehensive guide to building scalable ML pipelines in the AI era: from classical ML to LLMs, RAG, vector databases, and cloud-native MLOps across AWS, Azure, GCP, and OCI.\n  - **[Serverless Computing: When and When Not to Use It](https://brittocj.com/blog/serverless-when-to-use/)**: Serverless computing: vendor comparison (AWS Lambda, Azure Functions, GCP, OCI), cold starts, cost modeling, and when to choose serverless vs containers.\n  - **[Software Engineering Interview Prep: Security, Coding & Leadership](https://brittocj.com/blog/software-engineering-interview-prep-security/)**: Software engineering interview preparation guide covering coding proficiency, security concepts (CWE, CVE, OWASP), security tools (CodeQL, Semgrep, fuzzers, sanitizers), Git, Linux, Bash, Docker, and leadership experience.\n  - **[Software Testing Ready Reckoner: JMeter, Selenium & SDLC Best Practices](https://brittocj.com/blog/software-testing-ready-reckoner/)**: A practical software testing ready reckoner: master JMeter performance testing, Selenium browser automation, SDLC environments, CI/CD quality gates, and pull request best practices. Ship software with confidence.\n  - **[SOLID Principles: Practical Guide with Python Examples](https://brittocj.com/blog/solid-principles-practical/)**: SOLID principles explained with practical Python examples: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.\n  - **[SQL vs. NoSQL: Choosing the Right Database for Your Use Case](https://brittocj.com/blog/sql-vs-nosql/)**: Evaluation criteria for relational databases, document stores, time-series, and graph databases.\n  - **[Technology Trends 2026: What's Shaping the Cloud Landscape](https://brittocj.com/blog/technology-trends-2026/)**: AI integration, quantum computing, edge computing, and emerging architectural patterns.\n  - **[Testing Infrastructure: Unit, Integration, and End-to-End Tests](https://brittocj.com/blog/testing-infrastructure/)**: Building test pyramids, chaos engineering, and ensuring infrastructure reliability.\n  - **[TypeScript vs JavaScript Cheatsheet: Types, Tooling, and Migration](https://brittocj.com/blog/typescript-cheatsheet/)**: TypeScript vs JavaScript: core differences, types, tooling, and a practical cheatsheet for developers. Type system, interfaces, generics, modules, async patterns, and a side-by-side comparison.\n  - **[Visual Studio Code: Best Practices, Essential Extensions and a Productive Development Workflow](https://brittocj.com/blog/visual-studio-code-best-practices/)**: Visual Studio Code best practices: extensions, configuration, remote development, debugging, security, security-conscious tooling and a productive workflow.\n  - **[Web Servers in 2026: Nginx vs Apache vs IIS and How to Choose](https://brittocj.com/blog/web-servers-2026/)**: Nginx vs Apache vs IIS and how to choose: reverse proxies, TLS termination, WSGI/ASGI, containers, Kubernetes, HTTP/2/3, WebSockets, and a production deployment checklist.\n  - **[Understanding YHWH (\u0d2f\u0d39\u0d4b\u0d35) and the Different Meanings of LORD, Lord, and lord in the Bible](https://brittocj.com/blog/yhwh-lord-lord-lord/)**: Understanding the Hebrew name YHWH (Yahweh) and the different meanings of LORD, Lord, and lord in English Bible translations.\n  - **[Zero Trust Architecture in Cloud Environments](https://brittocj.com/blog/zero-trust-architecture/)**: Implementing zero-trust principles for identity, access control, and network security at enterprise scale.\n";

  var KNOWLEDGE_URLS = ["/llms.txt", "/SITE_KNOWLEDGE.md"];

  function loadKnowledgeBase() {
    if (knowledgeText !== null) return;
    var tried = 0;
    function tryNext() {
      if (tried >= KNOWLEDGE_URLS.length) {
        knowledgeText = KNOWLEDGE_EMBEDDED || null;
        return;
      }
      var url = KNOWLEDGE_URLS[tried++];
      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error("unavailable: " + url);
          return r.text();
        })
        .then(function (t) {
          knowledgeText = t;
        })
        .catch(function () {
          tryNext();
        });
    }
    tryNext();
  }

  var STOPWORDS = {
    what: 1,
    who: 1,
    whom: 1,
    whose: 1,
    is: 1,
    the: 1,
    of: 1,
    and: 1,
    to: 1,
    a: 1,
    in: 1,
    for: 1,
    on: 1,
    with: 1,
    how: 1,
    many: 1,
    tell: 1,
    me: 1,
    that: 1,
    this: 1,
    it: 1,
    as: 1,
    at: 1,
    by: 1,
    or: 1,
    be: 1,
    are: 1,
    was: 1,
    were: 1,
    do: 1,
    does: 1,
    did: 1,
    can: 1,
    will: 1,
    would: 1,
    should: 1,
    there: 1,
    their: 1,
    from: 1,
    into: 1,
    per: 1,
    over: 1,
    all: 1,
    any: 1,
    some: 1,
    not: 1,
    but: 1,
    if: 1,
    than: 1,
    so: 1,
  };

  function findKnowledgeAnswer(text) {
    if (knowledgeText === null || !text) return null;
    var q = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(function (w) {
        return w && !STOPWORDS[w];
      });
    if (!q.length) return null;
    // Dedupe query keywords (preserve order).
    q = q.filter(function (w, i) {
      return q.indexOf(w) === i;
    });
    if (!q.length) return null;
    var matches = [];
    var seen = {};
    knowledgeText.split("\n").forEach(function (line) {
      var t = line.trim();
      // Skip empty lines, duplicates, and markdown heading/structure lines.
      if (!t || seen[t] || t.charAt(0) === "#") return;
      var lineWords = t.toLowerCase().match(/[a-z0-9]+/g) || [];
      var hits = 0;
      q.forEach(function (w) {
        if (lineWords.indexOf(w) !== -1) hits++;
      });
      if (hits > 0) {
        seen[t] = true;
        matches.push({ line: t, hits: hits });
      }
    });
    if (matches.length === 0) return null;
    // Rank by number of matched query keywords; break ties by line
    // length (shorter factual lines first), then original order.
    matches.sort(function (a, b) {
      if (b.hits !== a.hits) return b.hits - a.hits;
      if (a.line.length !== b.line.length) return a.line.length - b.line.length;
      return 0;
    });
    return matches
      .slice(0, 4)
      .map(function (m) {
        return m.line;
      })
      .join("\n\n");
  }
  loadKnowledgeBase();

  // --- Turnstile initialization (matches the site assistant reference) ---
  var aiChatWidgetId = null;
  var turnstileTooltipTimer = null;

  function updateSendButton() {
    if (sendBtn) sendBtn.disabled = !(window.aiChatToken || "");
  }

  function updateTurnstileTooltip() {
    var verified = !!(window.aiChatToken && window.aiChatToken.length > 0);
    if (turnstileWrap) {
      turnstileWrap.setAttribute("data-verified", verified ? "true" : "false");
    }
    if (turnstileEl) {
      if (verified) {
        turnstileEl.removeAttribute("aria-label");
      } else {
        turnstileEl.setAttribute("aria-label", "Tick to verify");
      }
    }
    if (verified) {
      // Verification succeeded: immediately hide the auto tooltip.
      if (turnstileTooltip)
        turnstileTooltip.classList.remove("ak-tooltip-visible");
      clearTurnstileTooltipTimer();
    }
  }

  function clearTurnstileTooltipTimer() {
    if (turnstileTooltipTimer !== null) {
      clearTimeout(turnstileTooltipTimer);
      turnstileTooltipTimer = null;
    }
  }

  function showTurnstileTooltipForSeconds(seconds) {
    if (turnstileTooltip) turnstileTooltip.classList.add("ak-tooltip-visible");
    clearTurnstileTooltipTimer();
    turnstileTooltipTimer = setTimeout(function () {
      if (turnstileTooltip)
        turnstileTooltip.classList.remove("ak-tooltip-visible");
    }, seconds * 1000);
  }

  function hideTurnstileTooltip() {
    if (turnstileTooltip)
      turnstileTooltip.classList.remove("ak-tooltip-visible");
  }

  function initAiChatTurnstile() {
    if (window.turnstile && document.getElementById("ai-chat-turnstile")) {
      aiChatWidgetId = window.turnstile.render(
        document.getElementById("ai-chat-turnstile"),
        {
          sitekey: turnstileSitekey,
          action: turnstileAction,
          theme: "dark",
          callback: function (t) {
            window.aiChatToken = t;
            updateSendButton();
            updateTurnstileTooltip();
          },
          "expired-callback": function () {
            window.aiChatToken = "";
            updateSendButton();
            updateTurnstileTooltip();
          },
          "error-callback": function () {
            window.aiChatToken = "";
            updateSendButton();
            updateTurnstileTooltip();
          },
        },
      );
    }
  }
  updateSendButton();
  updateTurnstileTooltip();
  window.addEventListener("load", initAiChatTurnstile);
  if (window.turnstile) initAiChatTurnstile();

  // --- handleSubmit: mirrors the site assistant reference ---
  function handleSubmit(e) {
    e.preventDefault();
    if (!input || !windowEl) return;
    var token = window.aiChatToken || "";
    if (!token) {
      addMessage(
        "Please complete the Turnstile verification to send a message.",
        "ak-chat-message--bot",
      );
      messages.scrollTop = messages.scrollHeight;
      return;
    }
    var text = input.value.trim();
    if (!text) return;
    // Echo the user message.
    addMessage(text, "ak-chat-message--user");
    input.value = "";
    // Loading indicator (matches the reference: "Thinking...").
    var loadingDiv = addMessage("Thinking...", "ak-chat-message--bot");
    (async function () {
      try {
        // Knowledge grounding, if available.
        var ground = findKnowledgeAnswer(text);
        if (ground) {
          setBotMessageContent(loadingDiv, ground);
        } else {
          var res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: text,
              "cf-turnstile-response": token,
            }),
          });
          var data;
          if (
            (res.headers.get("content-type") || "").indexOf(
              "text/event-stream",
            ) !== -1
          ) {
            var sseText = await res.text();
            var sseParts = [];
            sseText.split("\n").forEach(function (line) {
              if (line.indexOf("data:") === 0) {
                sseParts.push(line.slice(5).replace(/^ /, ""));
              }
            });
            data = { reply: sseParts.join("\n") };
          } else {
            data = await res.json();
          }
          setBotMessageContent(
            loadingDiv,
            data.reply || data.error || "Something went wrong.",
          );
        }
      } catch {
        setBotMessageContent(
          loadingDiv,
          "Network error. Please try again later; for site information visit the Contact section (/#contact), call +91 80505 82288, or connect via LinkedIn (https://www.linkedin.com/in/brittocj).",
        );
      } finally {
        // Tokens are single-use: clear the token and reset the widget for the next turn.
        window.aiChatToken = "";
        updateSendButton();
        updateTurnstileTooltip();
        if (
          aiChatWidgetId !== null &&
          window.turnstile &&
          typeof window.turnstile.reset === "function"
        ) {
          window.turnstile.reset(aiChatWidgetId);
        }
      }
    })();
  }

  // --- Event wiring ---
  toggle.onclick = function () {
    if (box.style.display === "flex") {
      box.style.display = "none";
      clearTurnstileTooltipTimer();
      hideTurnstileTooltip();
    } else {
      box.style.display = "flex";
      if (!(window.aiChatToken && window.aiChatToken.length > 0)) {
        showTurnstileTooltipForSeconds(4);
      }
    }
  };
  closeBtn.onclick = function () {
    box.style.display = "none";
    clearTurnstileTooltipTimer();
    hideTurnstileTooltip();
  };
  form.onsubmit = handleSubmit;

  // --- Load Turnstile SDK (auto mode; widget is initialized on load) ---
  if (!window.turnstile) {
    var script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }
})();
