# راهنمای عملی و جامع Grok CLI برای توسعه نرم‌افزار
# Complete Practical Guide to Grok CLI for Software Development

این دوره یک راهنمای عملی، دوزبانه (**فارسی + انگلیسی**) و مبتنی بر مستندات رسمی برای توسعه‌دهندگان حرفه‌ای نرم‌افزار است که می‌خواهند از **Grok CLI (Grok Build TUI)** به‌عنوان یک دستیار و عامل کدنویسی هوشمند (AI Coding Agent) در پروژه‌های واقعی (Node.js، TypeScript، NestJS، React/Vue، PostgreSQL، Redis، Docker و CI/CD) استفاده کنند.

This course is a practical, bilingual (**Persian + English**), documentation-verified guide for experienced software engineers learning **Grok CLI (Grok Build TUI)** as an AI-powered coding agent for real-world development across Node.js, TypeScript, NestJS, React/Vue, PostgreSQL, Redis, Docker, and CI/CD.

> **نسخه تاییدشده / Verified Version:** `grok 2.0.31 (6601fc1d2a9d, public 1.0.122) [unified]`
> جزئیات راستی‌آزمایی دستورات و مستندات رسمی در [یادداشت‌های راستی‌آزمایی / Verification Notes](./verification-notes.md) آمده است.

---

## مشاهده دوره در مرورگر / Read the Course in Your Browser

برای مطالعه آسان، فایل `index.html` را در مرورگر باز کنید (با دوبار کلیک). این فایل کاملاً آفلاین است و به اینترنت یا سرور نیاز ندارد. پس از ویرایش فایل‌های `.md`، در پوشه اصلی دوره دستور `node build-html.mjs` را اجرا کنید تا فایل HTML دوباره ساخته شود. این اسکریپت فقط به Node.js نیاز دارد.

Open `index.html` in your browser (double-click it) for an easier reading experience. It works completely offline and needs no server. After editing the `.md` files, run `node build-html.mjs` from the course root to rebuild it. The build script requires only Node.js.

---

## فهرست کامل دوره / Complete Course Index

| ماژول / Module | عنوان فارسی / English Title | مسیر / Path |
| --- | --- | --- |
| **00** | نصب، راه‌اندازی و احراز هویت / Installation & Authentication | [00-installation/](./00-installation/README.md) |
| **01** | شروع کار با Grok CLI / Getting Started | [01-getting-started/](./01-getting-started/README.md) |
| **02** | مدیریت کانتکست / Context Management | [02-context-management/](./02-context-management/README.md) |
| **03** | دستورالعمل‌ها، قوانین و مهارت‌ها / Instructions, Rules & Skills | [03-instructions-and-skills/](./03-instructions-and-skills/README.md) |
| **04** | تحلیل پروژه و کاوش کدبیس / Project Understanding & Codebase Exploration | [04-project-exploration/](./04-project-exploration/README.md) |
| **05** | کار با Grok به‌عنوان عامل کدنویسی / Working with Grok as a Coding Agent | [05-coding-agent-workflows/](./05-coding-agent-workflows/README.md) |
| **06** | قابلیت‌های پیشرفته CLI / Advanced CLI Features | [06-advanced-features/](./06-advanced-features/README.md) |
| **07** | جریان‌های کاری حرفه‌ای / Professional Workflows | [07-professional-workflows/](./07-professional-workflows/README.md) |
| **08** | بهترین روش‌ها و اشتباهات رایج / Best Practices & Common Mistakes | [08-best-practices/](./08-best-practices/README.md) |
| **09** | پروژه پایانی واقعی (NestJS + TypeScript) / Real-World Final Project | [09-final-project/](./09-final-project/README.md) |

### مراجع سریع / Quick References
- [برگه تقلب دستورات / Command Cheatsheet](./cheatsheet.md)
- [واژه‌نامه دوزبانه / Bilingual Glossary](./glossary.md)
- [یادداشت‌های راستی‌آزمایی / Verification Notes](./verification-notes.md)

---

## مسیر پیشنهادی یادگیری / Recommended Learning Sequence

1. **فاز ۱ — پایه و محیط کار (روز ۱):** ماژول‌های `00` و `01` را مطالعه کنید، نصب و احراز هویت را بررسی کنید، حالت‌های `Shift+Tab` (به‌ویژه `Ask` و `Plan`) و مدیریت سشن‌ها (`-c`، `-r`، `/rewind`) را تمرین کنید.
   **Phase 1 — Foundations (Day 1):** Complete Modules `00` and `01`. Verify your install and auth, practice `Shift+Tab` modes (`Ask`, `Plan`), and session control (`-c`, `-r`, `/rewind`).
2. **فاز ۲ — کنترل کانتکست و استانداردسازی تیمی (روز ۲–۳):** ماژول‌های `02` و `03` را یاد بگیرید. یک `AGENTS.md` تمیز و اولین مهارت سفارشی (`SKILL.md`) برای پروژه NestJS یا TypeScript خود بنویسید و با `grok inspect` بررسی کنید.
   **Phase 2 — Context & Team Standards (Days 2–3):** Study Modules `02` and `03`. Write a clean `AGENTS.md` and your first custom `SKILL.md` for a NestJS/TypeScript repo, then verify with `grok inspect`.
3. **فاز ۳ — کاوش امن و کدنویسی مرحله‌ای (روز ۴–۵):** ماژول‌های `04` و `05` را با یک ریپوزیتوری واقعی تمرین کنید: ابتدا در حالت `Ask` یا `--sandbox read-only` تحلیل کنید، سپس با `/plan` برنامه‌ریزی و با Git Checkpoint پیاده‌سازی کنید.
   **Phase 3 — Safe Exploration & Agentic Coding (Days 4–5):** Practice Modules `04` and `05` on a real repo: explore in `Ask` mode or `--sandbox read-only`, plan with `/plan`, and implement in small Git-checkpointed phases.
4. **فاز ۴ — اتوماسیون، امنیت و سطح حرفه‌ای (هفته ۲):** ماژول‌های `06`، `07` و `08` را برای MCP، Hooks، Sandbox، Worktrees، اجرای Headless در CI/CD و حفاظت از اسرار پیاده‌سازی کنید.
   **Phase 4 — Automation, Security & Production Workflows (Week 2):** Master Modules `06`, `07`, and `08` covering MCP servers, hooks, Landlock sandboxing, git worktrees, headless CI/CD pipelines, and secret hygiene.
5. **فاز ۵ — پروژه پایانی (هفته ۲–۳):** ماژول `09` را از صفر تا تست و مستندسازی اجرا کنید تا همه مفاهیم را در کنار هم تثبیت کنید.
   **Phase 5 — Capstone Project (Weeks 2–3):** Execute Module `09` end-to-end to combine `AGENTS.md`, custom skills, Plan mode, incremental commits, code review, and tests.

---

## موضوعاتی که نیاز به تمرین عملی بیشتر دارند / Topics Requiring Further Practice

- **مهندسی کانتکست در مونو‌ریپوهای بزرگ / Context Engineering in Large Monorepos:** تشخیص زمان مناسب برای `/compact` در مقابل `/new` یا `/fork` تنها با تجربه روی کدبیس‌های واقعی به دست می‌آید.
- **طراحی قوانین `AGENTS.md` کوتاه و مؤثر / Writing Concise, High-Signal `AGENTS.md` Files:** فایل‌های طولانی‌تر لزوماً بهتر نیستند؛ اصلاح تدریجی قوانین بر اساس خطاهای تکراری عامل بسیار کلیدی است.
- **تنظیم دقیق مجوزها، Sandbox و Hooks / Tuning Permissions, Sandbox & Hooks:** طراحی پروفایل سفارشی در `.grok/sandbox.toml` و نوشتن اسکریپت‌های `PreToolUse` با `failClosed: true` برای تیم‌های DevOps.
- **کار هم‌زمان با Worktrees و Subagents / Parallel Work with Worktrees & Subagents:** اجرای چند شاخه کاری مجزا با `grok -w` و ادغام امن تغییرات در Git.
- **اجرای Headless و ACP در خطوط CI/CD / Headless & ACP Automation:** ترکیب `grok -p --output-format json` یا `streaming-json` با اسکریپت‌های بررسی PR و خودکارسازی.

---

## تفکیک مستندات رسمی و روش‌های پیشنهادی / Official Features vs. Recommended Workflows

در تمام درس‌های این دوره به‌وضوح بین این دو دسته تفکیک قائل شده‌ایم:
- **قابلیت رسمی (Officially Supported):** دستورات، فلگ‌ها، فایل‌های تنظیمات و رفتارهایی که مستقیماً در خروجی `grok --help` نسخه `2.0.31` و مستندات رسمی [docs.grok.com/build](https://docs.grok.com/build/overview) تأیید شده‌اند.
- **جریان کاری پیشنهادی (Recommended Workflow):** الگوهای مهندسی نرم‌افزار (مانند Git checkpointing، پرامپت‌نویسی مرحله‌ای، ساختار فایل‌های تست NestJS) که روی قابلیت‌های رسمی سوار می‌شوند.
