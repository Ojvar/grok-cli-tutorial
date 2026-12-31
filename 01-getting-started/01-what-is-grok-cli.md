# Grok CLI چیست و چگونه کار می‌کند؟
# What Is Grok CLI & How It Works

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/overview» و `grok --help»)

---

## مفهوم (فارسی)

**Grok CLI (Grok Build TUI)** یک **عامل کدنویسی ترمینالی (Terminal Coding Agent)** از شرکت xAI/SpaceXSI است. تفاوت کلیدی آن با یک چت‌بات ساده در این است که Grok فقط متن تولید نمی‌کند؛ بلکه در یک **حلقه عاملی (Agent Loop)** کار می‌کند:

1. **دریافت هدف یا پرامپت شما** همراه با کانتکست پروژه (`AGENTS.md»، مهارت‌ها، تاریخچه سشن).
2. **فراخوانی ابزارهای بومی و خارجی (Tool Calling):** خواندن فایل‌ها، جستجوی الگو با Grep، ویرایش فایل، اجرای دستورات شل (تست، بیلد، Git)، یا فراخوانی ابزارهای MCP.
3. **مشاهده خروجی واقعی:** مثلاً خروجی خطای TypeScript (`tsc») یا شکست یک تست Jest را می‌خواند.
4. **اصلاح و تکرار تا تحقق نتیجه:** کد را اصلاح می‌کند و دوباره تست می‌گیرد.

### سه شکل اجرای Grok CLI
- **حالت تعاملی TUI (`grok»):** رابط تمام‌صفحه ترمینال برای توسعه روزمره، مرور Diff، استفاده از Plan mode و داشبورد عامل‌ها.
- **حالت Headless (`grok -p "..."»):** اجرای تک‌نوبتی بدون TUI با خروجی `plain»، `json» یا `streaming-json» برای اسکریپت‌ها و CI/CD.
- **پروتکل ACP (`grok agent stdio»):** اجرا روی JSON-RPC از طریق `stdin/stdout» برای اتصال به ویرایشگرها (مانند Neovim) و ابزارهای دیگر.

---

## Concept (English)

**Grok CLI (Grok Build TUI)** is xAI/SpaceXSI's native terminal coding agent. Unlike a plain chat interface, it operates in an **agentic tool-use loop**:

1. **Receives your prompt** plus workspace context (`AGENTS.md», skills, session history).
2. **Invokes tools:** reads files, greps across the repo, edits code, runs shell commands (build/test/git), or calls external MCP tools.
3. **Observes real outputs:** reads compiler errors, test failures, or command stdout/stderr.
4. **Iterates until verified:** refines edits and re-runs checks under your permission rules and sandbox.

### Three Official Execution Modes
- **Interactive TUI (`grok»):** Fullscreen terminal UI for day-to-day coding, diff inspection, Plan mode, and Agent Dashboard.
- **Headless (`grok -p "..."»):** Non-interactive runs outputting `plain», `json», or `streaming-json» for scripts and CI/CD.
- **ACP (`grok agent stdio»):** JSON-RPC agent over `stdin/stdout» for editor/IDE integrations (such as Neovim plugins or custom tooling).

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

```bash
# ۱. ورود به پوشه پروژه و شروع سشن تعاملی / Start interactive TUI in a repo
cd ~/projects/my-nestjs-api
grok

# ۲. اجرای تک‌نوبتی بدون تغییر فایل برای تست سریع / One-off headless query
grok -p "List the top-level directories and explain the tech stack" --sandbox read-only

# ۳. مشاهده مدل‌های در دسترس / List available models
grok models
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **رفتار با Grok CLI مثل یک چت‌بات وب (کپی-پیست دستی فایل‌ها):** نیازی نیست کل محتوای یک فایل ۲۰۰ خطی را در پرامپت پیست کنید؛ با `@src/auth/auth.service.ts» به آن اشاره کنید یا بگذارید خودش جستجو کند.
- **اجرای `grok» در پوشه خانه (`~»):** همیشه `grok» را در ریشه ریپوزیتوری پروژه اجرا کنید (یا از `--cwd <PATH>» استفاده کنید) تا قوانین پروژه، `.gitignore» و ساختار Git به‌درستی کشف شوند.

### بهترین روش‌ها / Best Practices
- برای پروژه‌های ناآشنا، اولین اجرای خود را در حالت `Ask» (با `Shift+Tab») یا با `--sandbox read-only» شروع کنید.

---

## تمرین عملی / Hands-on Exercise

1. با `cd» وارد یکی از ریپوزیتوری‌های کوچک TypeScript یا Node.js خود شوید.
2. دستور `grok inspect» را اجرا کنید و ببینید Grok بدون نیاز به ورود به حساب، چه فایل‌های پیکربندی یا قوانینی را در آن پوشه شناسایی می‌کند.

---

## منابع رسمی / References
- [Grok Build — Terminal UI Overview](https://docs.grok.com/build/overview)
- [Headless & Scripting (ACP)](https://docs.grok.com/build/cli/headless-scripting)
