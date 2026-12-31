# سرورهای MCP و یکپارچه‌سازی‌ها
# MCP Servers & Integrations

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `grok mcp --help» و `docs.grok.com/build/features/mcp-servers»)

---

## مفهوم (فارسی)

**MCP (Model Context Protocol)** به Grok CLI اجازه می‌دهد به ابزارها و منابع خارجی (مانند PostgreSQL، GitHub، Linear، Jira، سیستم فایل محدود یا APIهای داخلی تیم شما) متصل شود. پس از اتصال، ابزارهای هر سرور با پیشوند **`<server>__<tool>»** در کنار ابزارهای بومی Grok قرار می‌گیرند.

### دو نوع سرور MCP پشتیبانی‌شده
1. **سرورهای محلی `stdio»:** یک فرایند محلی (مثلاً با `npx» یا باینری) که از طریق `stdin/stdout» با Grok صحبت می‌کند.
2. **سرورهای ریموت `http»:** یک URL ریموت با پشتیبانی خودکار از OAuth (توکن‌ها در `~/.grok/mcp_credentials.json» ذخیره می‌شوند) یا هدرهای ثابت با گسترش متغیر محیطی `${VAR}».

### دامنه کاربری و پروژه‌ای + سازگاری
- **سطح کاربر:** `~/.grok/config.toml»
- **سطح پروژه (`--scope project»):** در `.grok/config.toml» ریپوزیتوری ذخیره می‌شود (با اولویت بالاتر نسبت به تنظیمات کاربر؛ نیاز به اعتماد پوشه دارد).
- **سازگاری خودکار:** Grok فایل‌های `~/.claude.json»، `.cursor/mcp.json» و `.mcp.json» پروژه را نیز می‌خواند.

---

## Concept (English)

MCP servers expose external tools to Grok namespaced as `<server>__<tool>». Grok CLI provides first-class management via `grok mcp <subcommand>» and the TUI `/mcps» tab.

Verified subcommands in `grok 2.0.31»:
`list», `add», `remove», `enable», `disable», `list-tools», `login», `doctor».

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. افزودن، فهرست کردن و عیب‌یابی سرورهای MCP از خط فرمان
```bash
# افزودن یک سرور محلی stdio (مثلاً اتصال فقط‌خواندنی به PostgreSQL در پروژه)
grok mcp add --scope project pg-readonly -- npx -y @modelcontextprotocol/server-postgres "${READONLY_DATABASE_URL}"

# افزودن سرور ریموت HTTP با OAuth خودکار
grok mcp add --transport http linear https://mcp.linear.app/mcp

# افزودن سرور ریموت HTTP با هدر احراز هویت از متغیر محیطی
grok mcp add --transport http internal-api https://mcp.example.com/mcp   --header "Authorization: Bearer ${INTERNAL_MCP_TOKEN}"

# بررسی لیست، ابزارها و سلامت اتصال
grok mcp list
grok mcp list-tools pg-readonly
grok mcp doctor
```

### ۲. تعریف مستقیم در `~/.grok/config.toml» یا `.grok/config.toml»
```toml
[mcp_servers.pg_readonly]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-postgres", "${READONLY_DATABASE_URL}"]
enabled = true
startup_timeout_sec = 45
tool_timeout_sec = 6000

[mcp_servers.linear]
url = "https://mcp.linear.app/mcp"
headers = { "x-mcp-session-id" = "{{session_id}}" }
```

> **نکته عیب‌یابی:** اگر سرور `stdio» اجرا می‌شود اما وصل نمی‌شود، ابتدا `grok mcp doctor» بزنید و سپس لاگ `~/.grok/logs/mcp/<server>.stderr.log» را بخوانید. برای سرورهای `npx» که دفعه اول دانلود دارند، `startup_timeout_sec» را افزایش دهید.

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **وصل کردن دیتابیس Production با کاربر Read-Write به MCP:** برای دیتابیس‌ها همیشه از کاربر **فقط خواندنی (Read-Only Role)** استفاده کنید و در فایل `config.toml» از `${VAR}» به‌جای رشته اتصال واقعی بهره ببرید.
- **فراموش کردن غیرفعال کردن سرورهای کم‌کاربرد:** با `grok mcp disable <name>» یا کلید `Space» در `/mcps» سرورهایی را که الان نیاز ندارید خاموش کنید تا پنجره کانتکست سبک بماند.

### بهترین روش‌ها / Best Practices
- ابزارهای MCP که عملیات نوشتن روی سرویس خارجی انجام می‌دهند را تحت قوانین `ask» یا `PreToolUse» هوک نگه دارید.

---

## تمرین عملی / Hands-on Exercise

1. خروجی `grok mcp list» و `grok mcp add --help» را در ترمینال خود بررسی کنید.
2. ببینید کدام فلگ‌ها برای تنظیم متغیرهای محیطی و هدرها در `grok mcp add» وجود دارد.

---

## منابع رسمی / References
- [MCP Servers](https://docs.grok.com/build/features/mcp-servers)
- [Settings Reference — MCP Timeouts](https://docs.grok.com/build/settings/reference)
