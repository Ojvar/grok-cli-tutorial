# درک کانتکست در توسعه با هوش مصنوعی
# Understanding Context in AI-Assisted Development

> **وضعیت / Status:** قابلیت رسمی (`/context»، `grok inspect»، `AGENTS.md») + مفاهیم مهندسی کانتکست

---

## مفهوم (فارسی)

**کانتکست (Context)** تمام اطلاعاتی است که در لحظه پردازش پرامپت شما در **پنجره کانتکست (Context Window)** مدل قرار دارد. بر خلاف تصور رایج، Grok کل ریپوزیتوری ۵۰۰ هزار خطی شما را یک‌جا در حافظه نمی‌ریزد؛ بلکه کانتکست را **پویا و مرحله‌به‌مرحله** می‌سازد.

### دقیقاً چه چیزهایی وارد کانتکست Grok می‌شوند؟
1. **پرامپت سیستمی و ابزارها (System Prompt & Tool Definitions):** تعریف ابزارهای بومی (Read, Edit, Grep, Bash) و ابزارهای MCP فعال.
2. **قوانین پروژه و سراسری (`AGENTS.md» و `.grok/rules/»):** به‌صورت خودکار و کامل از ریشه تا پوشه کاری خوانده می‌شوند.
3. **فهرست مهارت‌ها (Skills Metadata):** نام و توضیح کوتاه مهارت‌های کشف‌شده (متن کامل `SKILL.md» هنگام نیاز یا فراخوانی بارگذاری می‌شود).
4. **حافظه بین‌سشنی (Cross-Session Memory):** یادداشت‌های مرتبط از حافظه در صورت فعال بودن.
5. **تاریخچه گفتگو و خروجی ابزارها (Conversation + Tool Outputs):** پرامپت‌های شما، پاسخ‌های Grok، محتوای فایل‌هایی که با `@» یا ابزار Read خوانده شده و خروجی دستورات ترمینال (مثلاً لاگ تست‌ها).

> **نکته کلیدی:** هرچه کانتکست با لاگ‌های طولانی و فایل‌های بی‌ربط پرتر شود، هم هزینه توکن بالاتر می‌رود و هم دقت مدل (Signal-to-Noise Ratio) افت می‌کند.

---

## Concept (English)

**Context** is everything inside the model's context window when it generates the next response or tool call. Grok does **not** dump your entire repository into memory upfront; it builds context dynamically as it explores.

### What Enters Grok's Context Window?
1. **System prompt & tool schemas:** Built-in tools (Read, Edit, Grep, Bash) plus enabled MCP tools.
2. **Global and project rules:** `AGENTS.md», `.grok/rules/*.md», and compatible rule files loaded from repo root down to cwd.
3. **Skill metadata:** Names and descriptions of discovered skills (full instructions load when invoked).
4. **Cross-session memory:** Relevant notes when memory is enabled.
5. **Conversation turns & tool outputs:** Your prompts, assistant replies, files referenced via `@» or Read, and shell stdout/stderr.

More noise in the context window directly reduces accuracy and wastes tokens.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

```bash
# بررسی فایل‌های قوانین، مهارت‌ها و MCP و برآورد توکن آن‌ها پیش از شروع سشن
grok inspect

# مشاهده نسخه JSON برای بررسی دقیق‌تر
grok inspect --json
```

درون TUI برای مشاهده میزان اشغال پنجره کانتکست در هر لحظه:
```text
/context
/session-info
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **فعال نگه داشتن ۱۰ سرور MCP غیرضروری در همه پروژه‌ها:** تعریف ابزارهای هر سرور MCP بخشی از پنجره کانتکست را در همان شروع سشن اشغال می‌کند. سرورهای غیرمرتبط را با `grok mcp disable <name>» یا در `/mcps» خاموش کنید.
- **اجرای دستورات پرخروجی (مثل `npm test --verbose» یا `cat huge.log») در سشن اصلی:** هزاران خط لاگ بی‌ربط مستقیماً وارد تاریخچه کانتکست می‌شوند.

### بهترین روش‌ها / Best Practices
- پیش از کار روی یک ریپو، یک بار `grok inspect» بزنید تا ببینید قوانین پروژه شما چند توکن مصرف می‌کنند.
- خروجی تست‌ها را محدود کنید (مثلاً فقط فایل تست مرتبط را اجرا کنید: `npx jest auth.service.spec.ts»).

---

## تمرین عملی / Hands-on Exercise

1. دستور `grok inspect» را در یکی از پروژه‌های خود اجرا کنید و خروجی آن را بررسی کنید.
2. هنگام کار در یک سشن TUI، پس از ۳ پرامپت دستور `/context» را اجرا کنید و ببینید چه بخشی از پنجره کانتکست مصرف شده است.

---

## منابع رسمی / References
- [Modes & Commands — /context](https://docs.grok.com/build/modes-and-commands)
- [AGENTS.md & grok inspect](https://docs.grok.com/build/features/project-rules)
- [Learn — Context](https://docs.grok.com/build/agents-window/learn/context)
