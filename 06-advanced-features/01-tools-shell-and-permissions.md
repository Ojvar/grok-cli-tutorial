# ابزارها، اجرای شل، مجوزها و سندباکس
# Built-in Tools, Shell, Permissions & Sandbox

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `grok --help»، `docs.grok.com/build/features/permissions» و `docs.grok.com/build/features/sandbox»)

---

## مفهوم (فارسی)

Grok CLI دو لایه امنیتی **جدا از هم** دارد که مکمل یکدیگرند:
1. **مجوزها (Permissions):** تصمیم می‌گیرند *آیا* یک فراخوانی ابزار (مثل `Bash»، `Edit»، `Read»، `Grep»، `MCPTool»، `WebFetch»، `WebSearch») اجازه اجرا دارد یا خیر.
2. **سندباکس (Sandbox):** در سطح هسته سیستم‌عامل (**Landlock** در لینوکس، Seatbelt در macOS) محدود می‌کند که یک ابزار تأییدشده *روی فایل‌سیستم و شبکه چه کاری می‌تواند بکند*.

### حالت‌های مجوزدهی (Permission Modes)
- **در TUI:** `ask» (پرسش قبل از اجرا)، `auto» (پیش‌فرض TUI؛ طبقه‌بندی‌کننده امنیتی)، `always-approve» (`Ctrl+O» یا `--always-approve»).
- **در CLI (`--permission-mode <MODE>» نسخه 2.0.31):** `default»، `acceptEdits»، `auto»، `dontAsk»، `bypassPermissions»، `plan».
- **قانون طلایی:** قوانین **`deny» همیشه بر `allow» اولویت دارند**—حتی در حالت `always-approve»!

### پروفایل‌های رسمی Sandbox (پیش‌فرض: `off»)
| پروفایل / Profile | خواندن فایل / Read | نوشتن فایل / Write | شبکه فرایند فرزند / Child Network | کاربرد / Use Case |
| --- | --- | --- | --- | --- |
| `off» | آزاد | آزاد | مجاز | بدون سندباکس (پیش‌فرض) |
| `workspace» | همه‌جا | فقط `CWD»، `~/.grok/» و temp | مجاز | توسعه روزمره ایمن |
| `devbox» | همه‌جا | شاخه‌های بالا به جز `/data» | مجاز | محیط‌های Devbox ابری |
| `read-only» | همه‌جا | فقط `~/.grok/» و temp | **مسدود (لینوکس)** | ممیزی و بررسی کد |
| `strict» | فقط `CWD» و مسیرهای سیستمی | `CWD»، `~/.grok/» و temp | **مسدود (لینوکس)** | مخازن نامطمئن |

> **نکته بسیار مهم لینوکس:** پروفایل‌های آماده به‌طور خودکار مسیرهایی مثل `~/.ssh» را برای خواندن نمی‌بندند؛ برای قفل کردن `~/.ssh» و `**/.env» یک **پروفایل سفارشی** در `~/.grok/sandbox.toml» بسازید!

---

## Concept (English)

Grok separates **Permissions** (whether a tool call may run) from **Sandbox** (what an approved process can touch on filesystem and network via Linux Landlock / macOS Seatbelt).

- **Permission rules:** Configured via `[permission] rules» in `~/.grok/config.toml» or per-run `--allow <RULE>» / `--deny <RULE>». Supported filters include `Bash», `Edit», `Read», `Grep», `MCPTool», `WebFetch», and `WebSearch». **`deny» always overrides `allow»** (and applies even under `--always-approve»).
- **Tool filtering:** `--tools <LIST>» and `--disallowed-tools <LIST>» allow or strip built-in tools per run.
- **Sandbox profiles:** `off», `workspace», `devbox», `read-only», `strict», plus custom profiles in `~/.grok/sandbox.toml» or `.grok/sandbox.toml».

---

## مثال‌های عملی و تنظیمات واقعی / Practical Examples & Real Configs

### ۱. قوانین Allow / Deny در `~/.grok/config.toml»
```toml
[ui]
permission_mode = "auto"

[permission]
rules = [
  { action = "allow", tool = "read" },
  { action = "allow", tool = "bash", pattern = "git status*" },
  { action = "allow", tool = "bash", pattern = "git diff*" },
  { action = "allow", tool = "bash", pattern = "npm test*" },
  { action = "deny",  tool = "bash", pattern = "rm -rf *" },
  { action = "deny",  tool = "bash", pattern = "git push --force*" },
]
```

### ۲. پروفایل Sandbox سفارشی برای حفاظت از کلیدهای SSH و فایل‌های `.env»
مسیر: `~/.grok/sandbox.toml»
```toml
[profiles.secure-dev]
extends = "workspace"
restrict_network = false
deny = ["~/.ssh", "**/.env", "**/.env.*", "**/*.pem", "**/*.key"]
```

اجرای Grok با پروفایل سفارشی:
```bash
grok --sandbox secure-dev

# یا مسدود کردن ابزارهای وب و محدود کردن دستورات در یک اجرا
grok --disable-web-search --deny "Bash(rm -rf *)" --sandbox workspace
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **تصور اینکه `--sandbox workspace» خواندن `~/.ssh/id_github» را می‌بندد:** پروفایل `workspace» فقط *نوشتن* را به `CWD» محدود می‌کند. برای منع *خواندن* اسرار، حتماً از `deny» در `sandbox.toml» استفاده کنید.
- **نادیده گرفتن اینکه شبکه درون‌فرایندی (API مدل) در `strict» باز می‌ماند:** `restrict_network» شبکه فرایندهای فرزند (مثل `curl» در Bash) را روی لینوکس می‌بندد تا کد نامطمئن نتواند داده را به بیرون بفرستد، ولی ارتباط خود Grok با API مدل برقرار می‌ماند.

### بهترین روش‌ها / Best Practices
- روی لینوکس (Manjaro/Arch با کرنل مدرن و پشتیبانی کامل Landlock)، `[sandbox] profile = "secure-dev"» را به‌عنوان استاندارد توسعه روزمره خود قرار دهید.

---

## تمرین عملی / Hands-on Exercise

1. با دستور `grok --help | grep -E "sandbox|permission|allow|deny|tools"» همه فلگ‌های امنیتی نسخه نصب‌شده خود را یک‌بار ببینید.
2. یک فایل نمونه `sandbox.toml» (در یک پوشه تمرینی) بنویسید که از `workspace» ارث ببرد و `**/.env» و `~/.ssh» را در `deny» بگذارد.

---

## منابع رسمی / References
- [Permissions](https://docs.grok.com/build/features/permissions)
- [Sandbox](https://docs.grok.com/build/features/sandbox)
