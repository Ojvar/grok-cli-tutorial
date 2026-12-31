# احراز هویت و پیکربندی اولیه
# Authentication & Initial Configuration

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `grok login --help` و `docs.grok.com/build/settings`)

---

## مفهوم (فارسی)

Grok CLI سه روش رسمی برای احراز هویت دارد که بسته به محیط کار (دسکتاپ شخصی، سرور ریموت/SSH، یا خطوط CI/CD) یکی را انتخاب می‌کنید:

1. **ورود با مرورگر (پیش‌فرض روی دسکتاپ):** با اجرای `grok` برای اولین بار یا اجرای `grok login`، مرورگر باز می‌شود و پس از تأیید، نشست شما ذخیره می‌شود.
2. **ورود با کد دستگاه (`--device-auth`):** مناسب سرورهای بدون مرورگر یا اتصال SSH. یک کد و آدرس URL نمایش می‌دهد تا از مرورگر دستگاه دیگری تأیید کنید.
3. **کلید API (`XAI_API_KEY`):** مناسب اسکریپت‌ها، Docker و CI/CD. هیچ فایلی در مرورگر باز نمی‌شود و احراز هویت از طریق متغیر محیطی انجام می‌گیرد.

### پوشه خانه Grok (`~/.grok`)
تمام تنظیمات شخصی، تاریخچه سشن‌ها، مهارت‌های سراسری، هوک‌ها، کش اعتبار و لاگ‌های MCP در پوشه `~/.grok` (یا مسیر تعریف‌شده در متغیر محیطی `GROK_HOME`) نگهداری می‌شوند:
- `~/.grok/config.toml`: فایل اصلی تنظیمات (مدل پیش‌فرض، سرورهای MCP، حالت مجوزدهی، تنظیمات UI و Sandbox).
- `~/.grok/auth.json`: اطلاعات نشست احرازهویت‌شده (**محرمانه — هرگز به اشتراک نگذارید**).
- `~/.grok/trusted_folders.toml`: فهرست پوشه‌های پروژه‌ای که به هوک‌ها و MCP آن‌ها اعتماد کرده‌اید.
- `~/.grok/skills/`، `~/.grok/hooks/`، `~/.grok/plugins/`: افزونه‌های سطح کاربر.

---

## Concept (English)

Grok CLI supports three official authentication flows depending on your environment:

1. **Browser Login (Desktop default):** Launching `grok` for the first time or running `grok login` opens your browser and caches credentials locally.
2. **Device-Code Auth (`--device-auth`):** Designed for SSH sessions and headless servers without a local browser.
3. **API Key (`XAI_API_KEY`):** Designed for CI pipelines, containers, and automated scripts.

### The Grok Home Directory (`~/.grok`)
User-level configuration, sessions, logs, and extensions live under `~/.grok` (overridable via `GROK_HOME`):
- `~/.grok/config.toml`: Main TOML configuration file (models, MCP servers, permissions, UI, sandbox).
- `~/.grok/auth.json`: Cached auth credentials (**sensitive — never share or commit**).
- `~/.grok/trusted_folders.toml`: Record of project directories trusted for project hooks/MCPs.
- `~/.grok/skills/`, `~/.grok/hooks/`, `~/.grok/plugins/`: Global user extensions.

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ۱. روش‌های احراز هویت / Authentication Commands
```bash
# دسکتاپ محلی (مرورگر باز می‌شود) / Local desktop (opens browser)
grok login

# سرور ریموت یا SSH بدون مرورگر / Remote SSH without browser
grok login --device-auth

# CI/CD یا اسکریپت با کلید API / API key for CI or scripts
export XAI_API_KEY="xai-your-api-key-placeholder"
grok -p "Say hello"

# بررسی وضعیت حساب متصل‌شده / Check signed-in account
grok whoami

# خروج و پاک کردن نشست / Sign out
grok logout
```

### ۲. نمونه پایه و ایمن برای `~/.grok/config.toml`
```toml
[models]
default = "grok-build"

[ui]
permission_mode = "auto"   # "ask" | "auto" | "always-approve"
theme = "auto"
compact_mode = false
show_thinking_blocks = true

[sandbox]
profile = "workspace"      # "off" | "workspace" | "read-only" | "strict"
```

### ۳. بررسی فضای مصرفی و تنظیمات کشف‌شده / Inspect Disk Usage & Config
```bash
# نمایش حجم مصرفی پوشه ~/.grok / Show ~/.grok disk usage
grok du

# نمایش تنظیمات، قوانین و افزونه‌هایی که Grok در پوشه فعلی می‌بیند
grok inspect
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **قرار دادن مستقیم کلید API در `config.toml` پروژه یا Git:** هرگز کلید واقعی `xai-...` را در فایل‌های داخل ریپوزیتوری ننویسید. در `config.toml` از گسترش متغیر محیطی مانند `${MY_API_KEY}` استفاده کنید.
- **اشتباه گرفتن `~/.grok/config.toml` با `.grok/config.toml` پروژه:** برخی تنظیمات امنیتی مانند `[ui] permission_mode` فقط در تنظیمات کاربری (`~/.grok/config.toml`) اعمال می‌شوند و فایل پروژه نمی‌تواند مجوز شما را به‌صورت مخفیانه به `always-approve` تغییر دهد.

### بهترین روش‌ها / Best Practices
- روی لپ‌تاپ/دسکتاپ شخصی از ورود مرورگری (`grok login`) استفاده کنید و کلیدهای `XAI_API_KEY` را فقط برای CI/CD یا سرویس‌های خودکار نگه دارید.
- برای تنظیمات ظاهری و کلیدهای TUI، از دستور داخلی `/settings` درون Grok استفاده کنید تا خطای نحوی در TOML رخ ندهد.

---

## تمرین عملی / Hands-on Exercise

1. بدون تغییر در تنظیمات سیستم، وضعیت فعلی حساب و فضای دیسک Grok را بررسی کنید:
   ```bash
   grok whoami
   grok du
   ```
2. در یک پوشه موقت (مثلاً `/tmp/grok-test`) دستور `grok inspect` را اجرا کنید و ببینید Grok به‌طور پیش‌فرض چه تنظیماتی را کشف می‌کند.

---

## منابع رسمی / References
- [Grok Build — Overview & Authentication](https://docs.grok.com/build/overview)
- [Settings & config.toml](https://docs.grok.com/build/settings)
- [Settings Reference (Environment Variables)](https://docs.grok.com/build/settings/reference)
- [Enterprise Authentication](https://docs.grok.com/build/enterprise)
