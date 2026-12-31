# امنیت، حفاظت از اسرار، Git Checkpoint و اعتماد نکردن کورکورانه
# Security, Secret Protection, Git Checkpoints & Verification

> **وضعیت / Status:** قابلیت رسمی (`sandbox.toml»، `[permission] deny»، هوک `PreToolUse» با `failClosed») + بهترین روش‌های امنیتی

---

## مفهوم (فارسی)

عامل کدنویسی به ترمینال و فایل‌های سیستم شما دسترسی دارد؛ بنابراین رعایت اصول امنیتی زیر غیرقابل مذاکره است:

### ۱. حفاظت از اسرار و فایل‌های حساس (Secrets & `.env»)
- **هرگز** کلید API، رمز دیتابیس، رمز SMTP یا کلید خصوصی SSH را در پرامپت چت، `AGENTS.md»، `SKILL.md» یا `seed.ts» ننویسید.
- یک پروفایل سفارشی در `~/.grok/sandbox.toml» بسازید که دسترسی به `~/.ssh»، `**/.env»، `**/.env.*»، `**/*.pem» و `**/*.key» را در `deny» قرار دهد.
- یک هوک `PreToolUse» با `"failClosed": true» برای مسدود کردن دسترسی به `.env» و دستورات مخرب (`rm -rf»، `git push --force»، `DROP DATABASE») تنظیم کنید.
- در فایل‌های `config.toml» برای MCP، همیشه از سینتکس گسترش متغیر محیطی `${VAR}» استفاده کنید.

### ۲. اعتماد نکردن کورکورانه به کد تولیدی (Never Trust Blindly)
هوش مصنوعی ممکن است در موارد زیر اشتباهات ظریف داشته باشد:
- ایزوله‌سازی Tenant در کوئری‌های Multi-tenant (فراموش کردن `where: { tenantId }» در یک کوئری!).
- مدیریت خطاها، Race Conditionها و تراکنش‌های دیتابیس.
- بسته‌های npm منقضی‌شده یا نام‌های اشتباه API در نسخه‌های جدید فریم‌ورک.
**قانون طلایی:** شما مسئول نهایی هر خط کدی هستید که با نام شما در Git Commit می‌شود.

### ۳. استفاده منظم از Git Checkpoints
- **پیش از شروع کار با Grok:** مطمئن شوید `git status» تمیز است (هیچ تغییر ذخیره نشده‌ای ندارید).
- **روی شاخه جداگانه یا Worktree (`grok -w») کار کنید.**
- **پس از هر فاز موفق و تست‌شده:** یک Commit کوچک بزنید (مثلاً `wip: phase 1 schema and dto»). در پایان می‌توانید قبل از Push آن‌ها را Squash/Rebase کنید.

---

## Concept (English)

Treat a coding agent with the same security rigor as any developer workstation tool:
1. **Protect secrets:** Never paste live credentials into prompts, rules, or seed scripts. Deny `~/.ssh», `**/.env*», and `**/*.pem» in `~/.grok/sandbox.toml», enforce `[permission] deny» rules, and use `failClosed: true» `PreToolUse» hooks.
2. **Never trust AI code blindly:** Manually review diffs for tenant-isolation leaks, auth bypasses, SQL injection, race conditions, and silent error swallowing.
3. **Git Checkpoints:** Always start from a clean `git status», work on a feature branch or `grok -w» worktree, and commit after every verified phase.

---

## چک‌لیست امنیتی سریع قبل از هر سشن / Pre-Session Security Checklist

```bash
# ۱. وضعیت Git تمیز است؟ / Clean working tree?
git status

# ۲. روی شاخه main نیستیم؟ / Not directly on main/production?
git branch --show-current

# ۳. فایل‌های پیکربندی و هوک‌های کشف‌شده را می‌شناسیم؟ / Know loaded rules/hooks?
grok inspect

# ۴. اجرا با پروفایل سندباکس ایمن / Launch with sandbox
grok --sandbox workspace
```

---

## تمرین عملی / Hands-on Exercise

1. چک‌لیست ۴ مرحله‌ای بالا را در یک ریپوی واقعی تمرین کنید و بررسی کنید آیا فایل `.env» پروژه در `.gitignore» قرار دارد یا خیر.

---

## منابع رسمی / References
- [Sandbox — Custom Profiles & Deny Lists](https://docs.grok.com/build/features/sandbox)
- [Permissions](https://docs.grok.com/build/features/permissions)
- [Hooks — failClosed](https://docs.grok.com/build/features/hooks)
