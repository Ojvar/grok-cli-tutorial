# هوک‌ها، اجرای Headless و پروتکل ACP
# Hooks, Headless Scripting & ACP

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/features/hooks» و `docs.grok.com/build/cli/headless-scripting»)

---

## مفهوم (فارسی)

### ۱. هوک‌ها (Hooks)
هوک‌ها دستورات شل (`command») یا درخواست‌های وب (`http») هستند که در رویدادهای چرخه حیات Grok اجرا می‌شوند. کاربردهای واقعی آن‌ها شامل مسدود کردن دستورات خطرناک پیش از اجرا، اجرای خودکار Prettier/ESLint پس از ویرایش فایل، لاگ‌گیری و ارسال اعلان دسکتاپ هنگام پایان نوبت است.

- **مسیر فایل‌های JSON هوک:** شخصی در `~/.grok/hooks/*.json» و پروژه‌ای در `<project>/.grok/hooks/*.json» (هوک‌های پروژه برای اولین بار نیاز به تأیید `/hooks-trust» یا فلگ `--trust» دارند).
- **رویدادهای رسمی:** `SessionStart»، `SessionEnd»، `UserPromptSubmit»، `PreToolUse»، `PostToolUse»، `PostToolUseFailure»، `PermissionDenied»، `Stop»، `StopFailure»، `Notification»، `SubagentStart»، `SubagentStop»، `PreCompact»، `PostCompact».
- **قرارداد اجرا (Script Contract):**
  - رویداد به شکل JSON روی `stdin» ارسال می‌شود (`hookEventName»، `sessionId»، `cwd»، `workspaceRoot»، `toolName»، `toolInput»).
  - در `PreToolUse»: کد خروج `0» یعنی مجاز؛ کد خروج `2» یا چاپ `{"decision": "deny", "reason": "..."}» روی `stdout» یعنی **مسدود**.
  - **بسیار مهم:** به طور پیش‌فرض هوک‌ها **fail-open** هستند (اگر اسکریپت کرش یا تایم‌اوت کند، ابزار اجرا می‌شود). برای هوک‌های امنیتی حتماً **`"failClosed": true»** بگذارید تا در صورت خطای اسکریپت، ابزار مسدود شود!

### ۲. حالت Headless و پروتکل ACP
- **Headless (`grok -p»):** خروجی `plain»، `json»، یا `streaming-json» (مناسب اسکریپت‌های Bash/Node و CI/CD). از `--no-auto-update» یا `GROK_DISABLE_AUTOUPDATER=1» استفاده کنید.
- **ACP (`grok agent stdio»):** اجرای Grok به عنوان سرور JSON-RPC روی `stdin/stdout» برای اتصال به ویرایشگرها و ابزارهای سفارشی.

---

## Concept (English)

### 1. Lifecycle Hooks
Hooks run shell commands (`"type": "command"») or HTTP POST webhooks (`"type": "http"») on lifecycle events (`PreToolUse», `PostToolUse», `UserPromptSubmit», `Stop», etc.).
- Locations: `~/.grok/hooks/*.json» (user) and `.grok/hooks/*.json» (project; requires `/hooks-trust»).
- Contract: JSON event on `stdin». Exit `0» allows, exit `2» (or `{"decision":"deny","reason":"..."}») blocks. Set **`"failClosed": true»** on security gates (`PreToolUse» / `UserPromptSubmit») so crashes or timeouts block instead of failing open.

### 2. Headless & ACP
- `grok -p "..." --output-format json|streaming-json» for pipelines and automation.
- `grok agent stdio» runs Grok as an ACP (Agent Client Protocol) JSON-RPC agent over stdin/stdout.

---

## مثال‌های عملی / Practical Examples

### مثال ۱: هوک `PreToolUse» با `failClosed: true» برای جلوگیری از دست زدن به `.env»
فایل: `.grok/hooks/block-env.json»
```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|Edit|Read",
        "hooks": [
          {
            "type": "command",
            "command": "./scripts/grok-block-env.sh",
            "timeout": 5,
            "failClosed": true
          }
        ]
      }
    ]
  }
}
```

اسکریپت `./scripts/grok-block-env.sh»:
```bash
#!/usr/bin/env bash
set -euo pipefail
payload="$(cat)"
if echo "$payload" | grep -qE '(.env($|[^a-zA-Z0-9._-])|.env.local|.env.production)'; then
  echo '{"decision":"deny","reason":"Access to .env secret files is blocked by project hook"}'
  exit 2
fi
exit 0
```

### مثال ۲: هوک `PostToolUse» برای فرمت خودکار فایل‌های TypeScript با Prettier
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit",
        "hooks": [
          {
            "type": "command",
            "command": "npx prettier --write --ignore-unknown src/",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

### مثال ۳: اجرای Headless در اسکریپت با `streaming-json»
```bash
GROK_DISABLE_AUTOUPDATER=1 grok -p "Audit src/auth/ for missing input validation"   --sandbox read-only   --output-format json   --max-turns 5 > audit-report.json
```

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **تأیید کورکورانه `/hooks-trust» روی یک ریپوی کلون‌شده از اینترنت:** هوک‌های پروژه کد دلخواه روی ماشین شما اجرا می‌کنند؛ پیش از زدن `/hooks-trust»، حتماً فایل‌های `.grok/hooks/*.json» را بخوانید.
- **فراموش کردن `failClosed: true» روی هوک‌های امنیتی:** بدون آن، یک خطای نحوی کوچک در اسکریپت Bash باعث عبور دستور خطرناک می‌شود.

### بهترین روش‌ها / Best Practices
- اسکریپت‌های `PreToolUse» و `UserPromptSubmit» را بسیار سریع (زیر ۱ ثانیه) بنویسید تا سرعت TUI کم نشود.

---

## تمرین عملی / Hands-on Exercise

1. با دستور `bash -n» صحت نحوی اسکریپت `grok-block-env.sh» بالا را بررسی کنید و با یک JSON آزمایشی از طریق `echo '{"toolInput":{"path":".env"}}' | ./scripts/grok-block-env.sh» تست کنید که کد خروج `2» برمی‌گرداند.

---

## منابع رسمی / References
- [Terminal UI Hooks](https://docs.grok.com/build/features/hooks)
- [Headless & Scripting (ACP)](https://docs.grok.com/build/cli/headless-scripting)
