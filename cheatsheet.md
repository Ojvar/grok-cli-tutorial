# برگه تقلب Grok CLI / Grok CLI Practical Cheatsheet

مرجع سریع پرکاربردترین دستورات ترمینال، دستورات اسلش (Slash Commands) و میان‌برهای کلیدی در **Grok CLI `2.0.31»**.

---

## ۱. دستورات پایه ترمینال / Core CLI Commands

```bash
# شروع سشن تعاملی در پوشه فعلی / Start interactive TUI
grok

# شروع با یک پرامپت اولیه / Start with an initial prompt
grok "Explain the module structure of this NestJS app"

# ادامه آخرین سشن همین پوشه / Continue most recent session in cwd
grok -c

# باز کردن مجدد یک سشن خاص / Resume a session by ID or title
grok -r <session-id>

# شروع در یک Git Worktree جدید / Start in an isolated git worktree
grok -w --ref main "Refactor auth guards"

# اجرای Headless (مناسب اسکریپت و CI) / Single-turn headless run
grok -p "List all TODO comments in src/" --output-format json

# بررسی قوانین، مهارت‌ها، هوک‌ها و MCPهای کشف‌شده / Inspect discovered config
grok inspect
grok inspect --json

# اجرای امن فقط‌خواندنی / Read-only sandbox for auditing
grok --sandbox read-only

# بررسی سلامت ترمینال و محیط / Check terminal, clipboard, color support
grok doctor

# به‌روزرسانی CLI / Check or install updates
grok update --check
grok update
```

---

## ۲. احراز هویت و مدیریت سشن / Auth & Sessions

```bash
grok login                     # ورود از طریق مرورگر / Browser login
grok login --device-auth       # ورود روی سرور ریموت یا SSH / Device-code auth
grok whoami                    # نمایش حساب کاربری فعلی / Show signed-in account
grok logout                    # خروج و پاک‌سازی توکن کش‌شده / Sign out

grok sessions list             # فهرست سشن‌های این پوشه / List sessions
grok sessions search "auth"    # جستجو در سشن‌ها / Search sessions
grok sessions delete <id>      # حذف دائمی یک سشن / Delete session
grok export <id> out.md        # خروجی Markdown از سشن / Export transcript
```

---

## ۳. دستورات اسلش پرکاربرد در TUI / Essential TUI Slash Commands

| دستور / Command | کاربرد / Purpose |
| --- | --- |
| `/plan [desc]» | ورود به حالت برنامه‌ریزی / Enter Plan mode |
| `/view-plan» | مشاهده مجدد طرح ذخیره‌شده / Reopen saved plan |
| `/context» | بررسی میزان مصرف پنجره کانتکست / Check context usage |
| `/compact [hint]» | فشرده‌سازی تاریخچه گفتگو / Compact conversation history |
| `/rewind» | بازگشت به یک پرامپت قبلی (فایل‌ها دست‌نخورده می‌مانند) / Rewind conversation |
| `/new» (یا `/clear») | شروع سشن جدید تمیز / Start a clean new session |
| `/fork [--worktree]» | انشعاب سشن فعلی به یک سشن موازی / Fork session |
| `/btw <question>» | پرسش جانبی بدون قطع کردن کار اصلی / Side question |
| `/goal <objective>» | اجرای هدف‌محور چنددوره‌ای تا تحقق شرط پایان / Autonomous goal loop |
| `/model <name>» | تغییر مدل فعال / Switch model |
| `/effort» | تنظیم سطح استدلال مدل / Set reasoning effort |
| `/usage» | مشاهده مصرف اعتبار / Check credit usage |
| `/remember <note>» | ذخیره یک نکته در حافظه / Save memory note |
| `/memory» | مرور و مدیریت حافظه‌ها / Browse memories |
| `/skills», `/hooks», `/mcps», `/plugins» | باز کردن پنجره مدیریت افزونه‌ها روی تب مربوطه / Extensions modal |
| `/settings» | باز کردن تنظیمات TUI / Open settings modal |
| `/quit» (یا `/exit») | خروج از Grok / Quit |

---

## ۴. میان‌برهای کلیدی مهم / Key Shortcuts

| کلید / Key | عملکرد / Action |
| --- | --- |
| `Shift+Tab» | چرخش بین حالت‌ها: `Agent → Plan → Ask → Auto → Always-approve» |
| `@path/to/file» | ارجاع مستقیم فایل یا پوشه در پرامپت / Mention file in prompt |
| `Ctrl+T» | نمایش پنل Todoهای سشن / Toggle session todo pane |
| `Ctrl+O» | فعال/غیرفعال کردن حالت Always-approve / Toggle always-approve |
| `Esc Esc» (در حالت Idle) | باز کردن منوی `/rewind» / Open rewind picker |
| `a» / `s» / `c» / `q» (در صفحه Plan) | تأیید (`a»)، درخواست اصلاح (`s»)، کامنت روی خط (`c»)، خروج (`q») |

---

## ۵. مدیریت MCP، Worktree و متغیرهای محیطی / MCP, Worktrees & Env Vars

```bash
# MCP
grok mcp list
grok mcp add --transport http linear https://mcp.linear.app/mcp
grok mcp add --scope project postgres -- npx -y @modelcontextprotocol/server-postgres "$DATABASE_URL"
grok mcp doctor

# Worktrees
grok worktree list
grok worktree rm <id> --dry-run
grok worktree gc

# Key Environment Variables (never commit secrets!)
export XAI_API_KEY="xai-..."           # احراز هویت در CI/اسکریپت
export GROK_SANDBOX="workspace"        # پروفایل سندباکس پیش‌فرض
export GROK_DISABLE_AUTOUPDATER=1      # غیرفعال‌سازی بررسی آپدیت در CI
```
