# سلسله‌مراتب دستورالعمل‌ها و فایل‌های قوانین (`AGENTS.md»)
# Instruction Hierarchy & Project Rules (`AGENTS.md»)

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/features/project-rules» و `grok --help»)

---

## مفهوم (فارسی)

به‌جای اینکه در هر سشن به Grok یادآوری کنید `از TypeScript سخت‌گیرانه استفاده کن، تست‌ها را با Jest بزن و برای DTOها از class-validator استفاده کن»، این قوانین را یک‌بار در **فایل‌های دستورالعمل** می‌نویسید تا Grok به‌صورت خودکار آن‌ها را بخواند.

### ترتیب کشف و اولویت قوانین (Discovery & Precedence)
Grok فایل‌های قوانین را به این ترتیب بارگذاری می‌کند و **فایل‌های عمیق‌تر (نزدیک‌تر به پوشه کاری) در صورت تعارض اولویت دارند**:

1. **قوانین سراسری (Global Rules):** در `~/.grok/» (اعمال روی تمام پروژه‌های سیستم شما).
2. **قوانین پروژه‌ای (Project Rules):** از ریشه مخزن Git تا پوشه کاری فعلی (`cwd»).
   در هر پوشه، Grok فایل‌های زیر را می‌خواند:
   - `AGENTS.md»، `Agents.md»، `AGENT.md»
   - `.grok/rules/*.md» (تمام فایل‌های Markdown داخل این پوشه)
   - **سازگاری خودکار با ابزارهای دیگر:** `CLAUDE.md»، `Claude.md»، `CLAUDE.local.md»، و فایل‌های `*.md» در `.claude/rules/» و `.cursor/rules/» (و همچنین `.mdc» در `.cursor/rules/»).
   - فایل‌هایی که در `.gitignore» هستند نادیده گرفته می‌شوند (مناسب برای فایل‌های محلی شخصی).
3. **قوانین تک‌سشنی (Per-Run CLI Flags):**
   - `--rules "<TEXT>"»: متن قانون را به انتهای پرامپت سیستمی همین اجرا اضافه می‌کند.
   - `--system-prompt <PROMPT_OR_PATH>» یا `--system-prompt-file <PATH>» یا `--system-prompt-override <PROMPT>»: پرامپت سیستمی را به‌طور کامل جایگزین می‌کند (برای موارد پیشرفته و تخصصی).

> **نکته رسمی:** فایل‌های `AGENTS.md» به‌صورت **کامل و بدون سقف حجم** خوانده می‌شوند؛ بنابراین کوتاه، دقیق و بدون حاشیه نوشتن آن‌ها بسیار مهم است.

---

## Concept (English)

Instead of repeating coding conventions every session, store them in rule files that Grok discovers automatically.

### Official Discovery Order (Deeper Wins on Conflict)
1. **Global rules:** under `~/.grok/».
2. **Directory tree walk:** from git repo root down to `cwd» (or `cwd» only outside a git repo). In each directory, Grok reads:
   - `AGENTS.md», `Agents.md», `AGENT.md»
   - Every `*.md» inside `.grok/rules/»
   - Built-in compatibility: `CLAUDE.md», `Claude.md», `CLAUDE.local.md», plus `.claude/rules/*.md» and `.cursor/rules/*.md» / `.mdc».
   - Files matched by `.gitignore» are skipped.
3. **Per-invocation flags:**
   - `--rules "<TEXT>"» appends extra rules to the system prompt for a single run.
   - `--system-prompt», `--system-prompt-file», `--system-prompt-override» replace the system prompt entirely.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. ساختار پیشنهادی مونو‌ریپو با `AGENTS.md» تودرتو / Nested Monorepo Structure
```text
my-platform/
├── AGENTS.md                        # قوانین کلی مخزن (Git، TypeScript، امنیت)
├── .grok/
│   └── rules/
│       └── database.md              # قوانین اختصاصی PostgreSQL و Prisma/TypeORM
├── apps/
│   ├── api/AGENTS.md                # قوانین اختصاصی NestJS (DTO، Guards، Jest)
│   └── web/AGENTS.md                # قوانین اختصاصی Vue 3 / Quasar / Pinia
```

### ۲. نمونه واقعی یک `AGENTS.md» استاندارد برای پروژه NestJS + TypeScript
```markdown
# Project Rules — Takio API

## Tech Stack
- Node.js 22, TypeScript (strict), NestJS 11, PostgreSQL (Prisma), Redis.

## Commands
- Typecheck: `npm run typecheck»
- Lint: `npm run lint»
- Unit tests: `npx jest <path-to-spec>»

## Coding Conventions
- Never use `any»; prefer explicit interfaces or `unknown» with type guards.
- Validate all request payloads using DTO classes with `class-validator».
- Never hardcode secrets, API keys, or SMTP passwords; read from `ConfigService».
- Keep controllers thin; put business logic inside injectable services.

## Verification
- After code changes, run typecheck and relevant unit tests before reporting done.
```

### ۳. بررسی قوانین کشف‌شده و استفاده از `--rules» / Verify with `grok inspect»
```bash
# نمایش مسیر تمام فایل‌های قوانین کشف‌شده و تعداد تقریبی توکن هرکدام
grok inspect

# افزودن قانون موقت فقط برای یک اجرا بدون ویرایش فایل
grok --rules "Respond in concise bullet points. Do not touch migration files."
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **نوشتن یک `AGENTS.md» ۱۵۰۰ خطی:** چون کل فایل در هر سشن بارگذاری می‌شود، هم توکن هدر می‌رود و هم مدل قوانین کلیدی را در میان متن طولانی گم می‌کند.
- **بازنویسی پرامپت سیستمی با `--system-prompt-override» بدون ضرورت:** این فلگ دستورالعمل‌های پایه عامل را جایگزین می‌کند و معمولاً به جای آن `--rules» یا `AGENTS.md» انتخاب امن‌تر و بهتری است.

### بهترین روش‌ها / Best Practices
- `AGENTS.md» را زیر ۱۰۰–۱۵۰ خط نگه دارید و قوانین تخصصی‌تر (مثلاً قوانین دیتابیس یا امنیت) را به `.grok/rules/*.md» بشکنید.
- هر بار که Grok اشتباه تکراری کرد (مثلاً به‌جای `pnpm» از `npm» استفاده کرد)، همان یک خط را به `AGENTS.md» اضافه کنید.

---

## تمرین عملی / Hands-on Exercise

1. در یک پوشه آزمایشی، یک `AGENTS.md» کوتاه (۲۰ خط) برای استک NestJS/TypeScript خود بسازید.
2. دستور `grok inspect» را در همان پوشه اجرا کنید و مطمئن شوید فایل شما همراه با برآورد توکن در خروجی نمایش داده می‌شود.

---

## منابع رسمی / References
- [AGENTS.md & Project Rules](https://docs.grok.com/build/features/project-rules)
- [CLI Reference](https://docs.grok.com/build/cli/reference)
