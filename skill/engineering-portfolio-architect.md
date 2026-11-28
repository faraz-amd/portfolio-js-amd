Renzler Engineering Skills for GitHub Copilot
A modular Agent Skills pack to evolve renzler.netlify.app into an evidence-led engineering portfolio and build real projects across Linux, IoT, Android debugging, test automation, and agentic AI testing.
Important audit note
The deployed URL identifies the site as Ahmad Faraz — Automation & Software Engineering, but automated page extraction did not expose the page sections or source code. This pack therefore does not pretend to have completed a visual/source audit. Run engineering-portfolio-architect against the actual repository before changing the app.
Included skills
Skill	Purpose
engineering-portfolio-architect	Audit and evolve the portfolio, content, UX, project evidence and positioning
linux-systems-engineering	Linux diagnostics, shell tools, services, networking, storage, containers
iot-embedded-engineering	Arduino, ESP32, Raspberry Pi, sensors, MQTT, safe hardware workflows
android-device-debugging	ADB, logcat, app/device diagnostics, Android tooling
test-automation-reliability	Playwright, Selenium, API/contract testing, CI, flaky-test debugging
agentic-ai-testing	Bounded test agents, tool policies, deterministic verification, LLM evaluation
engineering-case-study-writer	Evidence-based project write-ups and junior portfolio mentoring


Install in a repository
Copy the .github/skills/ directory into the root of your portfolio repository. The expected structure is:
your-portfolio/
└── .github/
    └── skills/
        ├── engineering-portfolio-architect/
        │   └── SKILL.md
        ├── linux-systems-engineering/
        │   └── SKILL.md
        ├── iot-embedded-engineering/
        │   └── SKILL.md
        ├── android-device-debugging/
        │   └── SKILL.md
        ├── test-automation-reliability/
        │   └── SKILL.md
        ├── agentic-ai-testing/
        │   └── SKILL.md
        └── engineering-case-study-writer/
            └── SKILL.md
GitHub Copilot Agent Skills use a folder containing a SKILL.md file with YAML frontmatter. You can also install skills in a personal skills location supported by your Copilot client.
First prompts to run
1. Use engineering-portfolio-architect. Inspect this repository and produce docs/portfolio-audit.md. Do not modify files yet.
2. Use engineering-portfolio-architect. Based on the audit, propose a prioritized redesign that keeps the existing framework and makes the portfolio an engineering lab.
3. Use engineering-portfolio-architect and engineering-case-study-writer. Create a data model for featured projects and case studies. Do not fabricate project evidence.
4. Use test-automation-reliability. Audit the current app's build, tests, accessibility and CI. Fix only verified P0 issues.
5. Use agentic-ai-testing. Design a safe demo project that investigates Playwright failures with read-only tools and deterministic verification.
6. Use linux-systems-engineering. Propose a first Linux diagnostic utility that can be demonstrated safely in a container.
7. Use iot-embedded-engineering. Design an IoT demo with a simulator-first path and clearly separated hardware verification.
8. Use android-device-debugging. Propose an ADB-based diagnostic project with privacy-safe log redaction.
Recommended portfolio strategy
Avoid presenting every interest as a separate skill badge. Build a coherent story around systems debugging and intelligent test engineering:
- Linux & device diagnostics: understand what is happening below the application layer.
- IoT & Android: work across real devices, constrained environments, connectivity and logs.
- Automation & reliability: reproduce, validate and prevent failures.
- Agentic testing: use AI to investigate and orchestrate tools, while deterministic checks decide correctness.
Ship 3–5 complete projects with source, reproducible setup, tests, evidence, and case studies. Mark work honestly as simulated, emulator-tested, bench-tested, or field-tested.Use the engineering-portfolio-architect skill. Inspect the current repository and produce a factual audit of the existing app: framework, routes, sections, assets, responsiveness, accessibility, performance, tests, deployment, and content credibility. Run only safe read-only commands initially. Do not modify files. Separate verified findings from assumptions and propose a prioritized plan to turn this into an engineering portfolio focused on Linux, IoT, Android debugging, test automation, and agentic AI testing.