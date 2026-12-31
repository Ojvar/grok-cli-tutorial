# رابط ترمینالی (TUI) و حالت‌های کاری
# Terminal UI & Session Modes

> **وضعیت / Status:** قابلیت رسمی (تأییدشده در `docs.grok.com/build/modes-and-commands» و `docs.grok.com/build/keyboard-shortcuts»)

---

## مفهوم (فارسی)

وقتی `grok» را در ترمینال اجرا می‌کنید، وارد رابط تعاملی **TUI** می‌شوید. مهم‌ترین مفهومی که از همان دقیقه اول باید مسلط شوید، **حالت‌های کاری سشن (Session Modes)** است که با کلید **`Shift+Tab»** بین آن‌ها جابه‌جا می‌شوید:

`Agent → Plan → Ask → Auto (در صورت فعال بودن) → Always-approve»

| حالت / Mode | رفتار دقیق / Exact Behavior | چه زمانی استفاده کنیم؟ / When to Use |
| --- | --- | --- |
| **Agent** | حالت پیش‌فرض: خواندن، ویرایش و اجرای شل (مطابق مجوزها). | پیاده‌سازی معمولی و تغییرات مشخص. |
| **Plan** | ابتدا کدبیس را می‌خواند و طرح می‌نویسد؛ تا پیش از تأیید شما **فقط فایل‌های Markdown** قابل ویرایش‌اند. | تغییرات معماری، فیچرهای چندفایلی، ریفکتورهای حساس. |
| **Ask** | **فقط خواندنی:** هیچ ویرایش فایل، حذف یا دستور شلی (حتی در زیرعامل‌ها) اجازه اجرا ندارد. | تحلیل کدبیس، پرسش‌های معماری، ممیزی امنیتی. |
| **Auto** | یک طبقه‌بندی‌کننده (Classifier) ابزارهای امن را خودکار تأیید می‌کند و برای دستورات خطرناک می‌پرسد. | توسعه سریع روزمره با لایه ایمنی هوشمند. |
| **Always-approve** | تمام فراخوانی ابزارها را خودکار تأیید می‌کند (اما قوانین `deny» و هوک‌های `PreToolUse» همچنان اعمال می‌شوند). | کار در محیط سندباکس‌شده یا کارهای تکراری با ریسک پایین. |

> **تفاوت مهم:** حالت `Ask» در چرخه `Shift+Tab» (که مانع ویرایش و شل می‌شود) با حالت مجوزدهی `ask» (که قبل از هر ابزار از شما تأیید می‌گیرد) متفاوت است. همچنین ابزارهای MCP در حالت `Ask» محدود نمی‌شوند و همچنان تابع قوانین Permissions هستند.

---

## Concept (English)

Inside the interactive TUI, pressing **`Shift+Tab»** cycles through session modes:

`Agent → Plan → Ask → Auto (when enabled) → Always-approve»

- **Agent:** Standard coding mode—reads, edits, and runs shell commands subject to permissions.
- **Plan:** Read & design first. Only Markdown files can be edited until you approve the plan (enter with `/plan» or `Shift+Tab»; review with `/view-plan»).
- **Ask:** Read-only code Q&A. File edits, deletes, and shell commands are refused (even for subagents), regardless of auto or always-approve. *(Note: MCP tools are still governed by your permission rules.)*
- **Auto:** Uses a safety classifier to auto-approve safe tool calls while prompting on risky ones.
- **Always-approve:** Skips permission prompts (`deny» rules and `PreToolUse» hooks still enforce blocks).

---

## مثال‌های عملی و دستورات واقعی / Practical Examples & Real CLI Commands

### ارجاع مستقیم به فایل با `@» و دستورات پرکاربرد TUI
درون محیط TUI:
```text
# ارجاع دقیق به یک فایل / Mention a specific file
@src/modules/auth/auth.service.ts Explain the JWT refresh token flow and potential race conditions.

# ورود مستقیم به Plan mode همراه با شرح کار / Enter Plan mode with a task
/plan Add Redis-backed rate limiting to the /auth/otp/request endpoint

# پرسش جانبی بدون قطع کردن کار در حال اجرا / Side question
/btw What version of @nestjs/common is installed in package.json?

# تنظیم میزان جزئیات نمایش فراخوانی ابزارها / Adjust transcript density
/density Diff focus
```

### میان‌برهای کاربردی TUI / Useful TUI Shortcuts
- `Shift+Tab»: چرخش بین حالت‌های سشن
- `Ctrl+T»: نمایش/مخفی‌کردن لیست Todoهای چندمرحله‌ای سشن
- `Ctrl+O»: روشن/خاموش کردن `always-approve»
- `Esc Esc» (در حالت بیکار): باز کردن منوی `/rewind»
- `/vim-mode»: فعال‌سازی کلیدهای شبیه Vim برای پیمایش تاریخچه (مناسب کاربران Neovim!)
- `/multiline» (یا `/ml»): تغییر حالت ورودی چندخطی

---

## اشتباهات رایج و بهترین روش‌ها / Common Mistakes & Best Practices

### اشتباهات رایج / Common Mistakes
- **تصور اینکه Plan mode جلوی دستور شل را می‌گیرد:** طبق مستندات رسمی، Plan mode ابزارهای ویرایش فایل (به‌جز Markdown) را قفل می‌کند، اما اگر دستور شل (Bash) مجاز باشد، همچنان ممکن است از طریق redirection روی دیسک بنویسد. برای قفل واقعی فایل‌سیستم از حالت `Ask» یا `--sandbox read-only» استفاده کنید.
- **کار دائمی در `Always-approve» بدون Sandbox:** اگر `Always-approve» را روشن می‌کنید، حتماً آن را با `--sandbox workspace» یا قوانین `deny» ترکیب کنید.

### بهترین روش‌ها / Best Practices
- از `/density Diff focus» هنگام کدنویسی و ریفکتور استفاده کنید تا تمرکز صفحه روی تغییرات کد باشد.
- چون کاربر Neovim هستید، `/vim-mode» و `/help» را همان جلسه اول امتحان کنید.

---

## تمرین عملی / Hands-on Exercise

1. پس از ورود به حساب در یک پروژه آزمایشی، `grok» را اجرا کنید.
2. با `Shift+Tab» بین حالت‌های `Agent»، `Plan» و `Ask» بچرخید و تغییر برچسب نوار وضعیت پایین صفحه را مشاهده کنید.
3. در حالت `Ask»، با `@package.json» یک سؤال درباره اسکریپت‌های پروژه بپرسید و مطمئن شوید هیچ فایلی تغییر نمی‌کند.

---

## منابع رسمی / References
- [Modes and Commands](https://docs.grok.com/build/modes-and-commands)
- [Keyboard Shortcuts](https://docs.grok.com/build/keyboard-shortcuts)
- [Plan Mode](https://docs.grok.com/build/features/plan-mode)
