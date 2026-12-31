# زیرعامل‌ها، Workflowها، Worktreeها و متغیرهای محیطی
# Subagents, Workflows, Worktrees & Configuration

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/features/subagents»، `workflows»، `worktrees» و `settings/reference»)

---

## مفهوم (فارسی)

### ۱. زیرعامل‌ها (Subagents) و پرسوناها (Personas)
زیرعامل‌ها سشن‌های فرزند مستقل با **پنجره کانتکست جداگانه** هستند که می‌توانند به صورت موازی کار کنند و خلاصه نتیجه را به والد برگردانند.
- **انواع داخلی (Built-in Types):**
  - `general-purpose»: عامل فرزند کامل (پیش‌فرض).
  - `explore»: فقط خواندن، فهرست کردن و جستجو (بدون شل و بدون ویرایش).
  - `plan»: تهیه طرح پیاده‌سازی (بدون شل و بدون ویرایش).
- **تعریف سفارشی:** در `.grok/agents/» یا `~/.grok/agents/» و همچنین فلگ `--agents <JSON>»؛ مدیریت با `/config-agents» (یا `/agents»).
- **پرسوناها (Personas):** لایه‌های رفتاری (لحن، تمرکز، قرارداد) در `.grok/personas/*.toml» یا `~/.grok/personas/*.toml»؛ مدیریت با `/personas».
- غیرفعال‌سازی در صورت نیاز: `grok --no-subagents» یا `GROK_SUBAGENTS=0».

### ۲. Workflowها و کارهای پس‌زمینه (Background Tasks)
- **Workflows:** ارکستراسیون چند زیرعامل در پس‌زمینه (توزیع کار، راستی‌آزمایی و برگرداندن گزارش). دستورات TUI: `/create-workflow»، `/workflow <name>»، `/workflows»، و `/deep-research <query>».
- **Background Tasks & Loop:** مدیریت کارهای پس‌زمینه و زیرعامل‌ها با `/tasks» و اجرای دوره‌ای پرامپت با `/loop [interval] <prompt>».
- **Agent Dashboard (`grok dashboard» یا `/dashboard»):** مشاهده و مدیریت هم‌زمان چند سشن فعال با پاسخ سریع به مجوزها.

### ۳. Worktrees (`grok -w»)
ایجاد Git worktree ایزوله برای هر سشن یا `/fork --worktree». Grok به‌طور خودکار worktreeهای بلااستفاده قدیمی‌تر از ۷ روز را پاک‌سازی (GC) می‌کند اما هرگز worktree دارای تغییرات commitنشده یا commitهای pushنشده را حذف نمی‌کند (قابل کنترل با `[worktree.auto_gc] enabled = false»).

### ۴. مهم‌ترین متغیرهای محیطی رسمی (Environment Variables)
| متغیر / Variable | پیش‌فرض / Default | کاربرد / Description |
| --- | --- | --- |
| `GROK_HOME» | `~/.grok» | مسیر پوشه تنظیمات، سشن‌ها و لاگ‌ها |
| `XAI_API_KEY» | — | کلید API برای حالت Headless و CI |
| `GROK_DEFAULT_MODEL» | از config | مدل پیش‌فرض سشن |
| `GROK_SANDBOX» | `off» | پروفایل سندباکس (`workspace»، `read-only»، `strict» یا سفارشی) |
| `GROK_RESPECT_GITIGNORE» | از config | احترام ابزارهای جستجو به `.gitignore» (`1»/`0») |
| `GROK_WEB_FETCH» | `0» | فعال‌سازی ابزار `web_fetch» (به‌دلیل امنیت پیش‌فرض خاموش است) |
| `GROK_LSP_TOOLS» | `0» | فعال‌سازی ابزار تحلیل کد LSP (`1»/`0») |
| `GROK_MEMORY» | از config | روشن/خاموش کردن حافظه بین‌سشنی (`1»/`0») |
| `GROK_SUBAGENTS» | `1» | روشن/خاموش کردن زیرعامل‌ها |
| `GROK_GOAL» | `1» | روشن/خاموش کردن دستور `/goal» |
| `GROK_WRITE_FILE» | `1» | با `0» ابزار نوشتن فایل غیرفعال می‌شود |
| `GROK_DISABLE_AUTOUPDATER» | unset | غیرفعال‌سازی آپدیت خودکار در CI و کانتینر |
| `GROK_LOG_FILE» / `RUST_LOG» | — | ثبت لاگ دیباگ (مثلاً `RUST_LOG=debug») |

---

## Concept (English)

- **Subagents:** Independent child sessions (`general-purpose», `explore», `plan») with isolated context windows; customize under `.grok/agents/» and `.grok/personas/*.toml».
- **Workflows & Dashboard:** Orchestrate parallel subagents via `/workflows» and monitor multiple sessions via `grok dashboard» / `/tasks».
- **Worktrees:** Isolated checkouts via `grok -w» or `/fork --worktree», with safe auto-GC (`grok worktree gc»).
- **Configuration & Env Vars:** Layer `~/.grok/config.toml», project `.grok/config.toml», and official `GROK_*» environment variables.

---

## مثال‌های عملی / Practical Examples

### ۱. ساخت یک پرسونا برای بازبین امنیتی در `.grok/personas/security-reviewer.toml»
```toml
name = "security-reviewer"
description = "Strict AppSec reviewer focused on OWASP, SQLi, auth bypass, and secret leaks"
instructions = """
Review code strictly for security flaws: injection, broken access control, tenant isolation leaks,
insecure defaults, and hardcoded secrets. Be concise and cite exact file paths and line numbers.
"""
```

### ۲. اجرای هم‌زمان دو تسک مستقل در دو Worktree و نظارت از داشبورد
```bash
# ترمینال ۱: فیچر جدید روی شاخه ایزوله
grok -w=feat-webhooks --ref main "Implement webhook delivery module"

# ترمینال ۲: بررسی هم‌زمان وضعیت تمام سشن‌ها
grok dashboard
```

### ۳. دیباگ کردن یک مشکل داخلی CLI با لاگ دقیق
```bash
GROK_LOG_FILE=/tmp/grok-debug.log RUST_LOG=debug grok --debug doctor
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **فراموش کردن ادغام تغییرات Worktree:** هر Worktree روی یک commit جداشده (Detached HEAD) ساخته می‌شود؛ پس از پایان کار، در آن پوشه شاخه بسازید و با Git عادی commit/merge کنید.
- **روشن کردن بی‌مورد `GROK_WEB_FETCH=1» روی پروژه‌های حساس:** این قابلیت به دلایل امنیتی به‌طور پیش‌فرض خاموش است؛ فقط وقتی نیاز واقعی دارید فعال کنید.

### بهترین روش‌ها / Best Practices
- اگر روی پروژه‌های TypeScript/Rust بزرگ کار می‌کنید و سرور LSP (مثل `typescript-language-server» یا `rust-analyzer») دارید، فعال کردن `GROK_LSP_TOOLS=1» دقت ناوبری سمبل‌ها را بالا می‌برد.

---

## تمرین عملی / Hands-on Exercise

1. در ترمینال خود خروجی `grok dashboard --help» و `grok automations --help» را بررسی کنید تا با قابلیت‌های اتوماسیون نسخه `2.0.31» آشنا شوید.

---

## منابع رسمی / References
- [Subagents](https://docs.grok.com/build/features/subagents)
- [Workflows](https://docs.grok.com/build/features/workflows)
- [Worktrees](https://docs.grok.com/build/features/worktrees)
- [Settings Reference](https://docs.grok.com/build/settings/reference)
