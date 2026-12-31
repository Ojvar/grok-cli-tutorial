# دستورات و گزینه‌های پایه CLI
# Basic Commands & CLI Options

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `grok --help» نسخه `2.0.31» و `docs.grok.com/build/cli/reference»)

---

## مفهوم (فارسی)

دستور `grok» هم به‌صورت **تعاملی (TUI)** و هم به‌صورت **فرمان‌خطی (Subcommands & Flags)** طراحی شده است. ساختار کلی دستور به این صورت است:

`grok [OPTIONS] [PROMPT]... [COMMAND]»

### دسته‌بندی فلگ‌های پرکاربرد
1. **مسیر و پوشه‌ها:** `--cwd <PATH>» (تنظیم پوشه کاری)، `--add-dir <DIR>» (افزودن پوشه‌های اضافی؛ قابل تکرار برای مونو‌ریپو یا ریپوهای مرتبط).
2. **سشن‌ها:** `-c / --continue»، `-r / --resume [<ID>]»، `-s / --session-id <UUID>»، `--fork [<ID>]»، `--fork-session».
3. **مدل و استدلال:** `-m / --model <MODEL>»، `--reasoning-effort <EFFORT>» (یا `--effort»).
4. **اجرای Headless و خروجی ساخت‌یافته:** `-p / --single [<PROMPT>]»، `--prompt-file <PATH>»، `--output-format <plain|json|streaming-json>»، `--json-schema <SCHEMA>»، `--max-turns <N>».
5. **ایمنی و کنترل ابزار:** `--sandbox <PROFILE>»، `--permission-mode <MODE>»، `--allow <RULE>»، `--deny <RULE>»، `--tools <LIST>»، `--disallowed-tools <LIST>»، `--no-plan»، `--no-subagents»، `--no-memory»، `--disable-web-search».
6. **نمایش ترمینال:** `--no-alt-screen» (اجرای درون‌خطی بدون گرفتن کل صفحه)، `--fullscreen».

---

## Concept (English)

The `grok» binary follows the syntax `grok [OPTIONS] [PROMPT]... [COMMAND]» and supports both interactive TUI sessions and scriptable CLI flags.

### Core Flag Categories (Verified in v2.0.31)
1. **Workspace:** `--cwd <PATH>», `--add-dir <DIR>» (repeatable for multi-repo work).
2. **Sessions:** `-c / --continue», `-r / --resume [<ID>]», `-s / --session-id <UUID>», `--fork [<ID>]», `--fork-session».
3. **Model & Reasoning:** `-m / --model <MODEL>», `--reasoning-effort <EFFORT>» (alias `--effort»).
4. **Headless & Structured Output:** `-p / --single [<PROMPT>]», `--prompt-file <PATH>», `--output-format <plain|json|streaming-json>», `--json-schema <SCHEMA>», `--max-turns <N>».
5. **Safety & Feature Toggles:** `--sandbox <PROFILE>», `--permission-mode <MODE>», `--allow <RULE>», `--deny <RULE>», `--tools <LIST>», `--disallowed-tools <LIST>», `--no-plan», `--no-subagents», `--no-memory», `--disable-web-search».
6. **Rendering:** `--no-alt-screen» (inline terminal rendering), `--fullscreen».

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

```bash
# ۱. اجرای هم‌زمان روی دو ریپو (مثلاً API و Frontend) / Multi-directory context
grok --cwd ~/projects/takio-api --add-dir ~/projects/takio-web

# ۲. اجرای تک‌نوبتی Headless با خروجی JSON و استخراج sessionId
SESSION_ID=$(grok -p "Summarize the database schema" --output-format json | jq -r '.sessionId')
echo "Session: $SESSION_ID"

# ۳. ادامه همان سشن Headless با پرسش دوم
grok -r "$SESSION_ID" -p "Now list missing indexes on foreign keys"

# ۴. ارسال پرامپت از روی فایل Markdown
grok --prompt-file ./review-checklist.md --sandbox read-only

# ۵. محدود کردن تعداد دورهای عامل در اسکریپت‌ها برای کنترل هزینه
grok -p "Check Dockerfile for security issues" --max-turns 5 --sandbox read-only
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **اشتباه گرفتن `-s / --session-id» با `-r / --resume»:** فلگ `-s» فقط برای نام‌گذاری UUID یک **سشن جدید** است و سشن قبلی را ادامه نمی‌دهد. برای ادامه دادن همیشه از `-r» یا `-c» استفاده کنید.
- **فراموش کردن `--max-turns» در اسکریپت‌های خودکار:** در اجرای `-p» درون CI، تعیین `--max-turns» از حلقه‌های طولانی و مصرف ناخواسته توکن جلوگیری می‌کند.

### بهترین روش‌ها / Best Practices
- هرگاه می‌خواهید ببینید یک زیرفرمان دقیقاً چه گزینه‌هایی دارد، مستقیماً از `grok <subcommand> --help» استفاده کنید (مثلاً `grok sessions --help» یا `grok worktree --help»).

---

## تمرین عملی / Hands-on Exercise

1. خروجی راهنمای سه زیرفرمان پرکاربرد را بررسی کنید:
   ```bash
   grok sessions --help
   grok inspect --help
   grok export --help
   ```
2. تفاوت بین فلگ‌های `--cwd» و `--add-dir» را برای حالتی که هم‌زمان روی یک سرویس NestJS و یک کلاینت Vue کار می‌کنید، در ذهن خود مرور کنید.

---

## منابع رسمی / References
- [CLI Reference](https://docs.grok.com/build/cli/reference)
- [Headless & Scripting](https://docs.grok.com/build/cli/headless-scripting)
