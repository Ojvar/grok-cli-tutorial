#!/usr/bin/env node
// Builds a fully offline, single-file course viewer. No dependencies required.
// Usage: node build-html.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const posix = path.posix;
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cmp = (a, b) => a.localeCompare(b, 'en', { numeric: true });

function discover() {
  const entries = fs.readdirSync(root, { withFileTypes: true });
  const files = [];
  if (fs.existsSync(path.join(root, 'README.md'))) files.push('README.md');
  const dirs = entries.filter(e => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules').map(e => e.name).sort(cmp);
  for (const dir of dirs) {
    const md = fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md')).sort(cmp);
    if (md.includes('README.md')) files.push(dir + '/README.md');
    for (const f of md) if (f !== 'README.md') files.push(dir + '/' + f);
  }
  const refs = ['cheatsheet.md', 'glossary.md', 'verification-notes.md'];
  for (const f of refs) if (fs.existsSync(path.join(root, f))) files.push(f);
  for (const e of entries.filter(e => e.isFile() && e.name.endsWith('.md')).map(e => e.name).sort(cmp)) {
    if (!files.includes(e)) files.push(e);
  }
  return files;
}

const files = discover();
const pages = files.map(file => {
  let route = file.replace(/\.md$/, '');
  if (route === 'README') route = '';
  else if (route.endsWith('/README')) route = route.slice(0, -'/README'.length);
  return { file, route, module: file.includes('/') ? file.split('/')[0] : null, md: fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n') };
});
const byFile = new Map(pages.map(p => [p.file, p]));
const warnings = [];

function href(page, anchor = '') {
  return '#/' + page.route.split('/').map(encodeURIComponent).join('/') + (anchor ? '?anchor=' + encodeURIComponent(anchor) : '');
}

function decode(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

function direction(text) {
  const clean = text
    .replace(/\x60+[^\x60]*\x60+/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, ' ');
  const fa = (clean.match(/[\u0620-\u064A\u066E-\u06D3\u06FA-\u06FC]/g) || []).length;
  const en = (clean.match(/[A-Za-z]/g) || []).length;
  if (!fa) return en ? 'ltr' : null;
  if (!en) return 'rtl';
  const first = clean.match(/[A-Za-z\u0600-\u06FF]/)?.[0] || '';
  // Persian words often start a bilingual heading; some Persian titles start with "Grok CLI".
  if (/[\u0600-\u06FF]/.test(first)) return fa >= en * 0.3 ? 'rtl' : 'ltr';
  return fa > en * 0.65 ? 'rtl' : 'ltr';
}

function mark(text) {
  const d = direction(text);
  return d === 'rtl' ? '\u200F' : d === 'ltr' ? '\u200E' : '';
}

function resolveLink(raw, page) {
  const url = raw.trim().replace(/^<|>$/g, '');
  if (/^(https?:)?\/\//i.test(url)) {
    return { href: url, external: true };
  }
  if (/^mailto:/i.test(url)) return { href: url };
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith('\\')) {
    warnings.push(page.file + ': unsupported link ' + url);
    return { href: '#' };
  }
  const hashAt = url.indexOf('#');
  const part = hashAt < 0 ? url : url.slice(0, hashAt);
  const anchor = hashAt < 0 ? '' : decode(url.slice(hashAt + 1));
  if (!part) return { href: href(page, anchor), target: page, anchor };
  let targetFile = posix.normalize(part.startsWith('/') ? decode(part).slice(1) : posix.join(posix.dirname(page.file), decode(part)));
  if (targetFile.endsWith('/') || (!byFile.has(targetFile) && fs.existsSync(path.join(root, targetFile)) && fs.statSync(path.join(root, targetFile)).isDirectory())) {
    targetFile = posix.join(targetFile, 'README.md');
  }
  const target = byFile.get(targetFile);
  if (target) return { href: href(target, anchor), target, anchor };
  if (fs.existsSync(path.join(root, targetFile))) {
    return { href: targetFile.split('/').map(encodeURIComponent).join('/') + (anchor ? '#' + encodeURIComponent(anchor) : '') };
  }
  warnings.push(page.file + ': missing link ' + url);
  return { href: url };
}

const mime = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.gif':'image/gif', '.svg':'image/svg+xml', '.webp':'image/webp' };

function inline(text, page) {
  const saved = [];
  const save = html => '\uE000' + (saved.push(html) - 1) + '\uE001';
  let s = text.replace(/\\([\\.*_+\-#<>\[\](){}!|~\x60"'>$^])/g, (_, c) => save(esc(c)));

  s = s.replace(/(\x60+)([\s\S]*?)\1(?!\x60)/g, (_, ticks, code) => {
    if (code.startsWith(' ') && code.endsWith(' ') && code.trim()) code = code.slice(1, -1);
    return save('<code dir="ltr">' + esc(code) + '</code>');
  });

  s = s.replace(/<(https?:\/\/[^\s>]+)>/g, (_, url) => save('<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(url) + '</a>'));
  s = s.replace(/<br\s*\/?>/gi, () => save('<br>'));
  s = s.replace(/<a\s+(?:id|name)=["']([^"']+)["']\s*><\/a>/gi, (_, id) => {
    page.anchors.add(id);
    return save('<span id="' + esc(id) + '"></span>');
  });

  s = s.replace(/(!?)\[([^\]\n]+)\]\(\s*(<[^>]+>|(?:[^()\s]|\([^()\s]*\))+)\s*(?:\s+"([^"]*)")?\)/g, (_, image, label, url, title) => {
    if (image) {
      let src = url.replace(/^<|>$/g, '');
      if (!/^https?:\/\//i.test(src) && !/^[a-z]+:/i.test(src)) {
        const local = posix.normalize(posix.join(posix.dirname(page.file), decode(src)));
        const abs = path.join(root, local);
        if (!local.startsWith('..') && fs.existsSync(abs) && mime[path.extname(abs).toLowerCase()]) {
          src = 'data:' + mime[path.extname(abs).toLowerCase()] + ';base64,' + fs.readFileSync(abs).toString('base64');
        } else src = '';
      } else if (!/^https?:\/\//i.test(src)) src = '';
      return save('<img src="' + esc(src) + '" alt="' + esc(label.replace(/\uE000(\d+)\uE001/g, (_, i) => saved[i].replace(/<[^>]+>/g, ''))) + '" loading="lazy">');
    }
    const link = resolveLink(url, page);
    if (link.target) page.links.push({ target: link.target.file, anchor: link.anchor || '', url });
    const inner = emphasis(esc(label));
    return save('<a href="' + esc(link.href) + '"' + (title ? ' title="' + esc(title) + '"' : '') +
      (link.external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + inner + '</a>');
  });

  s = s.replace(/\bhttps?:\/\/[^\s<>\uE000\uE001]+/g, raw => {
    let url = raw;
    let trailing = '';
    while (/[.,;:!?،؛)]$/.test(url)) {
      if (url.endsWith(')') && (url.match(/\(/g) || []).length >= (url.match(/\)/g) || []).length) break;
      trailing = url.slice(-1) + trailing;
      url = url.slice(0, -1);
    }
    return save('<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(url) + '</a>') + trailing;
  });

  s = emphasis(esc(s)).replace(/  \n|\\\n/g, '<br>');
  // Links contain saved code placeholders, so restore repeatedly.
  for (let n = 0; n < 4 && s.includes('\uE000'); n++) {
    s = s.replace(/\uE000(\d+)\uE001/g, (_, i) => saved[Number(i)]);
  }
  return s;
}

function emphasis(s) {
  return s
    .replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\p{L}\p{N}_])__(?=\S)([\s\S]*?\S)__(?![\p{L}\p{N}_])/gu, '$1<strong>$2</strong>')
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>')
    .replace(/(^|[^*\p{L}\p{N}])\*(?=[^\s*])([^*\n]*?[^\s*]|[^\s*])\*(?![*\p{L}\p{N}])/gu, '$1<em>$2</em>')
    .replace(/(^|[^\p{L}\p{N}_])_(?=[^\s_])([^_\n]*?[^\s_]|[^\s_])_(?![\p{L}\p{N}_])/gu, '$1<em>$2</em>'); 
}

const keywords = new Set('if then else elif fi for while do done in case esac function return export local readonly set unset exit import from default const let var class extends implements interface type enum public private protected async await new try catch finally throw switch break continue true false null undefined yes no on'.split(' '));
const shellCommands = new Set('grok cd ls cat mkdir npm npx pnpm yarn git docker curl wget sudo chmod cp mv rm echo printf node python python3 bash sh export source grep rg find which tee touch sleep tar unzip'.split(' '));

function highlight(code, lang) {
  lang = (lang || '').toLowerCase();
  if (['text','txt','plain','plaintext','output'].includes(lang)) return esc(code);
  if (lang === 'markdown' || lang === 'md') {
    return code.split('\n').map(line => {
      if (/^\s*#{1,6}\s/.test(line)) return '<span class="tk-k">' + esc(line) + '</span>';
      if (/^\s*(\x60{3,}|---)/.test(line)) return '<span class="tk-c">' + esc(line) + '</span>';
      return esc(line).replace(/\x60[^\x60]+\x60/g, m => '<span class="tk-s">' + m + '</span>');
    }).join('\n');
  }
  if (lang === 'diff') {
    return code.split('\n').map(line => {
      const c = line.startsWith('+') ? 'tk-s' : line.startsWith('-') ? 'tk-d' : line.startsWith('@') ? 'tk-k' : '';
      return c ? '<span class="' + c + '">' + esc(line) + '</span>' : esc(line);
    }).join('\n');
  }
  const shell = ['bash','sh','shell','zsh','console',''].includes(lang);
  const hashComments = shell || ['toml','yaml','yml','python','py','dockerfile','ini','env'].includes(lang);
  const comment = hashComments ? String.raw`(?:^|(?<=\s))#[^\n]*` : String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`;
  const re = new RegExp(
    '(' + comment + ')' +
    String.raw`|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')` +
    String.raw`|(\$\x7b[^}\n]+\}|\$[A-Za-z_][\w]*)` +
    String.raw`|(--?[A-Za-z][\w-]*)` +
    String.raw`|\b(\d+(?:\.\d+)?)\b` +
    String.raw`|([A-Za-z_][\w.-]*)`,
    'gm'
  );
  let out = '', last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    const t = m[0];
    let cls = '';
    const after = code.slice(m.index + t.length);
    if (m[1]) cls = 'tk-c';
    else if (m[2]) cls = /^\s*:/.test(after) && lang === 'json' ? 'tk-p' : 'tk-s';
    else if (m[3]) cls = 'tk-v';
    else if (m[4]) cls = 'tk-f';
    else if (m[5]) cls = 'tk-n';
    else if (m[6]) {
      if (['toml','yaml','yml','json'].includes(lang) && /^\s*[:=]/.test(after)) cls = 'tk-p';
      else if (keywords.has(t)) cls = 'tk-k';
      else if (shell && shellCommands.has(t)) cls = 'tk-k';
      else if (after.startsWith('(')) cls = 'tk-p';
    }
    out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
    last = m.index + t.length;
  }
  return out + esc(code.slice(last));
}

const blank = l => !l || !l.trim();
const indentOf = l => l.match(/^ */)[0].length;
const FENCE = /^\s*(\x60{3,}|~{3,})(.*)$/;
const HEAD = /^\s{0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/;
const HR = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const LIST = /^(\s*)([-+*]|\d+[.)])\s+(.*)$/;
const QUOTE = /^\s*>\s?/;

function cells(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const out = [];
  let cur = '', ticks = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') { cur += '\\|'; i++; continue; }
    if (c === '\x60') {
      let j = i;
      while (s[j] === '\x60') j++;
      const n = j - i;
      if (!ticks) ticks = n;
      else if (ticks === n) ticks = 0;
      cur += s.slice(i, j);
      i = j - 1;
      continue;
    }
    if (c === '|' && !ticks) { out.push(cur.trim()); cur = ''; }
    else cur += c;
  }
  out.push(cur.trim());
  return out.map(c => c.replace(/\\\|/g, '|'));
}

function isTable(lines, i) {
  if (i + 1 >= lines.length || !lines[i].includes('|') || !lines[i + 1].includes('|')) return false;
  const sep = cells(lines[i + 1]);
  return sep.length > 0 && sep.every(c => /^:?-+:?$/.test(c)) && sep.length === cells(lines[i]).length;
}

function startsBlock(lines, i) {
  const l = lines[i];
  return FENCE.test(l) || HEAD.test(l) || HR.test(l) || LIST.test(l) || QUOTE.test(l) || isTable(lines, i);
}

function slugify(s) {
  return s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}_\-\s]/gu, '')
    .trim()
    .replace(/\s/g, '-');
}

function plainText(s) {
  return s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\x60/g, '').replace(/\*\*|~~/g, '').trim();
}

function paragraph(text, page, tight = false) {
  const content = mark(text) + inline(text, page);
  return tight ? content : '<p dir="auto">' + content + '</p>\n';
}

function blocks(lines, page, tight = false) {
  let out = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (blank(line)) { i++; continue; }

    const fence = line.match(FENCE);
    if (fence) {
      const marker = fence[1];
      const lang = fence[2].trim().split(/\s+/)[0] || '';
      const base = indentOf(line);
      const code = [];
      i++;
      while (i < lines.length) {
        const end = lines[i].match(/^\s*(\x60{3,}|~{3,})\s*$/);
        if (end && end[1][0] === marker[0] && end[1].length >= marker.length) { i++; break; }
        const l = lines[i++];
        code.push(l.slice(Math.min(base, indentOf(l))));
      }
      const value = code.join('\n');
      page.codeCount++;
      out += '<div class="codeblock" dir="ltr"><div class="codehead"><span>' + esc(lang || 'text') +
        '</span><button type="button" class="copy" aria-label="کپی کد / Copy code">کپی / Copy</button></div><pre dir="ltr"><code dir="ltr" class="language-' +
        esc(lang) + '">' + highlight(value, lang) + '</code></pre></div>\n';
      continue;
    }

    if (HR.test(line)) { out += '<hr>\n'; i++; continue; }

    const h = line.match(HEAD);
    if (h) {
      const level = h[1].length;
      const text = h[2];
      const base = slugify(text) || 'section';
      let id = base, n = 0;
      while (page.anchors.has(id)) id = base + '-' + (++n);
      page.anchors.add(id);
      const title = plainText(text);
      page.headings.push({ level, id, title, dir: direction(text) || 'ltr' });
      out += '<h' + level + ' id="' + esc(id) + '" dir="auto">' + mark(text) + inline(text, page) +
        '<a class="heading-anchor" href="' + esc(href(page, id)) + '" aria-label="Link to section">#</a></h' + level + '>\n';
      i++;
      continue;
    }

    if (isTable(lines, i)) {
      const head = cells(line);
      const sep = cells(lines[i + 1]);
      i += 2;
      const rows = [];
      while (i < lines.length && !blank(lines[i]) && lines[i].includes('|')) rows.push(cells(lines[i++]));
      const dir = direction([head, ...rows].flat().join(' ')) || 'ltr';
      const attrs = j => {
        const a = sep[j] || '';
        const align = a.startsWith(':') && a.endsWith(':') ? 'center' : a.endsWith(':') ? 'right' : '';
        return ' dir="auto"' + (align ? ' style="text-align:' + align + '"' : '');
      };
      out += '<div class="tablewrap" data-dir="' + dir + '"><table dir="auto"><caption hidden>' + (dir === 'rtl' ? '\u200F' : '\u200E') + '</caption><thead><tr dir="auto">' +
        head.map((c, j) => '<th' + attrs(j) + '>' + mark(c) + inline(c, page) + '</th>').join('') +
        '</tr></thead><tbody>';
      for (const row of rows) {
        out += '<tr dir="auto">' + head.map((_, j) => {
          const c = row[j] || '';
          return '<td' + attrs(j) + '>' + mark(c) + inline(c, page) + '</td>';
        }).join('') + '</tr>';
      }
      out += '</tbody></table></div>\n';
      continue;
    }

    if (QUOTE.test(line)) {
      const q = [];
      while (i < lines.length && QUOTE.test(lines[i])) q.push(lines[i++].replace(QUOTE, ''));
      let kind = '';
      const gm = q[0]?.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/i);
      if (gm) {
        kind = gm[1].toLowerCase();
        if (kind === 'caution') kind = 'warning';
        q[0] = '**' + gm[1].toUpperCase() + '**';
      } else if (/^\s*\*\*/.test(q[0] || '')) {
        const label = (q[0].match(/^\s*\*\*(.*?)\*\*/) || [])[1] || '';
        kind = /هشدار|احتیاط|warning|caveat|danger|caution|تفاوت مهم/i.test(label) ? 'warning' :
          /نکته|tip/i.test(label) ? 'tip' : 'note';
      }
      out += '<blockquote dir="auto"' + (kind ? ' class="callout ' + kind + '"' : '') + '>' + mark(q.join('\n')) + blocks(q, page) + '</blockquote>\n';
      continue;
    }

    const first = line.match(LIST);
    if (first) {
      const base = first[1].length;
      const ordered = /^\d/.test(first[2]);
      const start = ordered ? parseInt(first[2], 10) : 1;
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(LIST);
        if (!m || m[1].length !== base || (/^\d/.test(m[2])) !== ordered || HR.test(lines[i])) break;
        const contentIndent = m[0].length - m[3].length;
        const item = [m[3]];
        let loose = false;
        i++;
        while (i < lines.length) {
          const l = lines[i];
          if (blank(l)) {
            let j = i + 1;
            while (j < lines.length && !lines[j].trim()) j++;
            if (j < lines.length && indentOf(lines[j]) > base) {
              while (i < j) { item.push(''); i++; }
              loose = true;
              continue;
            }
            if (j < lines.length) {
              const next = lines[j].match(LIST);
              if (next && next[1].length === base && (/^\d/.test(next[2])) === ordered && !HR.test(lines[j])) i = j;
            }
            break;
          }
          const ni = indentOf(l);
          if (ni > base) {
            item.push(l.slice(Math.min(ni, contentIndent)));
            i++;
            continue;
          }
          if (!startsBlock(lines, i) && item.length && !blank(item[item.length - 1])) {
            item.push(l);
            i++;
            continue;
          }
          break;
        }
        let task = '';
        const check = item[0].match(/^\[([ xX])\]\s+(.*)$/);
        if (check) {
          task = '<input type="checkbox" disabled' + (check[1].toLowerCase() === 'x' ? ' checked' : '') + '> ';
          item[0] = check[2];
        }
        let body = blocks(item, page, !loose);
        items.push('<li dir="auto"' + (check ? ' class="task"' : '') + '>' + mark(item.join('\n')) + task + body + '</li>\n');
      }
      const tag = ordered ? 'ol' : 'ul';
      const listDir = direction(first[3]);
      out += '<' + tag + ' dir="auto"' + (ordered && start !== 1 ? ' start="' + start + '"' : '') + '>' +
        (listDir === 'rtl' ? '\u200F' : listDir === 'ltr' ? '\u200E' : '') + items.join('') + '</' + tag + '>\n';
      continue;
    }

    const para = [line.trim()];
    i++;
    while (i < lines.length && !blank(lines[i]) && !startsBlock(lines, i)) {
      const previous = direction(para.join(' '));
      const next = direction(lines[i]);
      if (previous && next && previous !== next) {
        out += paragraph(para.join('\n'), page, tight && out === '');
        para.length = 0;
      }
      para.push(lines[i++].replace(/^\s+/, ''));
    }
    // Preserve an original Markdown hard break; otherwise single newlines stay readable as breaks
    // only between bilingual phases, which are stored on the same list item.
    out += paragraph(para.join('\n'), page, tight && out === '');
  }
  return out;
}

for (const page of pages) {
  page.anchors = new Set();
  page.headings = [];
  page.links = [];
  page.codeCount = 0;
  page.html = blocks(page.md.replace(/\t/g, '    ').split('\n'), page);
  const h1 = page.headings.filter(h => h.level === 1);
  if (h1.length >= 2) {
    page.fa = h1[0].title;
    page.en = h1[1].title;
  } else {
    const title = h1[0]?.title || page.file;
    const split = title.split(' / ');
    page.fa = split[0];
    page.en = split.slice(1).join(' / ');
  }
  delete page.md;
}

for (const page of pages) {
  for (const link of page.links) {
    const target = byFile.get(link.target);
    if (link.anchor && !target.anchors.has(link.anchor)) {
      warnings.push(page.file + ': missing anchor ' + link.url);
    }
  }
}


// Embedded viewer styles and browser script.
const css = `
:root {
  color-scheme: light;
  --bg: #f5f6f8;
  --surface: #ffffff;
  --side: #fbfcfd;
  --text: #222936;
  --muted: #647084;
  --border: #e3e7ee;
  --accent: #4f46c8;
  --accent-soft: #eeedfc;
  --code: #f0f2f6;
  --hover: #f0f2f7;
  --shadow: 0 8px 30px rgba(30,40,70,.06);
}
[data-theme="dark"] {
  color-scheme: dark;
  --bg: #111319;
  --surface: #181b23;
  --side: #15171e;
  --text: #e3e6ee;
  --muted: #9ba5b7;
  --border: #2c313e;
  --accent: #aaa5ff;
  --accent-soft: #2a2948;
  --code: #252a36;
  --hover: #222632;
  --shadow: none;
}
* { box-sizing: border-box; }
html { scroll-padding-top: 84px; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: "Vazirmatn", "Vazir", "Noto Sans Arabic", Tahoma, "Segoe UI", Arial, sans-serif;
  font-size: 16px;
  line-height: 1.85;
}
button, input { font: inherit; }
button { cursor: pointer; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[hidden] { display: none !important; }

.sidebar {
  position: fixed; inset: 0 auto 0 0;
  width: 320px; height: 100dvh;
  background: var(--side);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column;
  z-index: 30;
  transition: transform .2s ease;
}
.brand { display:flex; align-items:center; gap:12px; padding:22px 20px 16px; color:var(--text); }
.brand:hover { text-decoration:none; }
.logo {
  display:grid; place-items:center; width:42px; height:42px; flex:none;
  border-radius:12px; background:linear-gradient(135deg,#5750d6,#28245e);
  color:#fff; font:700 20px/1 monospace;
}
.brand strong { display:block; font-size:18px; line-height:1.3; }
.brand small { display:block; color:var(--muted); font-size:12px; line-height:1.5; }
.searchbox { padding:0 16px 14px; border-bottom:1px solid var(--border); position:relative; }
#search {
  width:100%; padding:9px 12px; border:1px solid var(--border);
  border-radius:10px; background:var(--surface); color:var(--text);
  font-size:14px; line-height:1.5;
}
.search-hint { display:block; margin:6px 2px 0; font-size:11px; color:var(--muted); line-height:1.4; }
#nav { overflow-y:auto; padding:12px 10px 24px; flex:1; overscroll-behavior:contain; }
.nav a { display:block; padding:8px 12px; border-radius:9px; color:var(--text); line-height:1.45; }
.nav a:hover { background:var(--hover); text-decoration:none; }
.nav a.active, .nav a.active:hover { background:var(--accent-soft); color:var(--accent); }
.nav .fa { display:block; font-size:13.5px; font-weight:600; }
.nav .en { display:block; font-size:12px; color:var(--muted); margin-top:2px; text-align:right; }
.nav .en.only, .nav a > .en:first-child { text-align:left; }
.nav a.active .en { color:var(--accent); }
details.module { margin:5px 0; }
details.module > summary {
  list-style:none; cursor:pointer; display:flex; align-items:flex-start; gap:8px;
  padding:9px 12px; border-radius:9px; user-select:none;
}
details.module > summary::-webkit-details-marker { display:none; }
details.module > summary:hover { background:var(--hover); }
details.module > summary > span { flex:1; min-width:0; }
details.module > summary::after { content:"›"; color:var(--muted); font-size:18px; line-height:1.2; transition:transform .15s; }
details.module[open] > summary::after { transform:rotate(90deg); }
details.module.current > summary { color:var(--accent); }
.lessons { margin:2px 0 8px 15px; padding-left:8px; border-left:1px solid var(--border); }
.nav-label { padding:16px 12px 6px; color:var(--muted); font-size:11px; font-weight:700; letter-spacing:.02em; }
.sidebar-foot { border-top:1px solid var(--border); padding:10px 20px; color:var(--muted); font-size:12px; }
.search-result .snippet { display:block; font-size:12px; color:var(--muted); margin-top:5px; line-height:1.65; overflow-wrap:anywhere; }
mark { background:#ffe58a; color:#222; border-radius:3px; padding:0 1px; }
[data-theme="dark"] mark { background:#6c5b17; color:#fff; }

.main { margin-left:320px; min-width:0; min-height:100dvh; transition:margin .2s; }
.topbar {
  position:sticky; top:0; z-index:15; height:64px;
  display:flex; align-items:center; gap:12px;
  padding:0 28px; background:var(--surface); border-bottom:1px solid var(--border);
}
.iconbtn {
  display:inline-flex; align-items:center; justify-content:center; gap:7px;
  min-width:38px; height:38px; padding:0 11px;
  border:1px solid var(--border); border-radius:10px;
  background:var(--surface); color:var(--text); font-size:13px; white-space:nowrap;
}
.iconbtn:hover { background:var(--hover); }
#breadcrumb { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--muted); font-size:13px; }
#progress { position:fixed; top:0; left:0; height:3px; width:0; background:var(--accent); z-index:50; }
.layout { max-width:1260px; margin:0 auto; padding:28px 28px 60px; display:grid; grid-template-columns:minmax(0,1fr) 210px; gap:24px; align-items:start; }
article {
  background:var(--surface); border:1px solid var(--border); border-radius:16px;
  padding:36px 44px 40px; box-shadow:var(--shadow); min-width:0;
  overflow-wrap:break-word;
}
.page-meta { display:flex; justify-content:space-between; gap:10px; color:var(--muted); font-size:12px; margin-bottom:20px; }
article > h1 { font-size:30px; line-height:1.45; margin:0 0 8px; letter-spacing:-.15px; }
article > h1 + h1 { font-size:22px; color:var(--muted); font-weight:600; margin-bottom:24px; }
article h2 { font-size:23px; line-height:1.5; margin:32px 0 14px; }
article h3 { font-size:19px; line-height:1.55; margin:26px 0 12px; }
article h4, article h5, article h6 { font-size:17px; line-height:1.55; margin:22px 0 10px; }
article p { margin:0 0 15px; }
article [dir="auto"], article [dir="rtl"], article [dir="ltr"] { text-align:start; }
article ul, article ol { padding-inline-start:28px; padding-inline-end:0; margin:0 0 16px; }
article li { padding-inline-start:4px; margin:7px 0; }
article li > ul, article li > ol { margin:8px 0 0; }
article li > p { margin-top:8px; }
article li > p:first-child { margin-top:0; }
article li.task { list-style:none; }
article li.task input { accent-color:var(--accent); margin-inline-end:5px; }
article hr { border:0; border-top:1px solid var(--border); margin:28px 0; }
article strong { font-weight:700; }
article a { overflow-wrap:anywhere; }
article a:not(.heading-anchor) { text-decoration:underline; text-decoration-color:color-mix(in srgb,var(--accent) 35%,transparent); text-underline-offset:3px; }
article img { max-width:100%; height:auto; }
.heading-anchor { opacity:0; margin-inline-start:8px; font-size:.7em; color:var(--muted); font-weight:400; }
h1:hover .heading-anchor,h2:hover .heading-anchor,h3:hover .heading-anchor,h4:hover .heading-anchor,.heading-anchor:focus { opacity:1; }

code, pre, kbd {
  font-family:"JetBrains Mono", "JetBrainsMono Nerd Font", "Cascadia Code", Consolas, "Liberation Mono", monospace;
  direction:ltr !important; text-align:left !important; unicode-bidi:isolate;
}
:not(pre) > code {
  display:inline-block; max-width:100%; vertical-align:baseline;
  background:var(--code); color:#9d2f68; border:1px solid var(--border);
  border-radius:5px; padding:0 5px; font-size:.84em; line-height:1.65;
  overflow-wrap:anywhere;
}
[data-theme="dark"] :not(pre) > code { color:#f0a6cb; }
.codeblock { direction:ltr; background:#161a24; color:#e4e8f2; border-radius:12px; margin:18px 0; overflow:hidden; border:1px solid #2a3040; }
.codehead { display:flex; justify-content:space-between; align-items:center; padding:6px 10px 6px 16px; background:#202634; color:#b4bfd2; font-size:12px; line-height:1.4; }
.copy { border:1px solid #414b60; background:#2a3243; color:#eef1f8; border-radius:6px; padding:3px 10px; font-size:12px; line-height:1.6; }
.copy:hover { background:#39445b; }
pre { margin:0; padding:16px 18px; overflow:auto; line-height:1.7; font-size:13.5px; tab-size:2; }
pre code { display:block; background:none; border:0; padding:0; color:inherit; font-size:inherit; white-space:pre; }
.tk-k { color:#c4b5fd; }
.tk-s { color:#a5d6a7; }
.tk-c { color:#8e9aaf; font-style:italic; }
.tk-v { color:#f9c784; }
.tk-f { color:#7dd3fc; }
.tk-n { color:#fca5a5; }
.tk-p { color:#93c5fd; }
.tk-d { color:#fda4af; }

.tablewrap { overflow-x:auto; margin:18px 0; border:1px solid var(--border); border-radius:12px; }
table { width:100%; border-collapse:collapse; font-size:14px; line-height:1.7; }
th, td { padding:11px 14px; border-bottom:1px solid var(--border); vertical-align:top; }
th { background:var(--hover); font-weight:700; }
tr:last-child td { border-bottom:0; }
tbody tr:hover { background:var(--side); }
blockquote { margin:18px 0; padding:12px 18px; border-inline-start:4px solid var(--muted); background:var(--hover); border-radius:8px; }
blockquote.callout { border-inline-start-color:#6366d4; background:#f3f2ff; }
blockquote.tip { border-inline-start-color:#149482; background:#effaf7; }
blockquote.warning { border-inline-start-color:#d99116; background:#fff8e8; }
[data-theme="dark"] blockquote.callout { background:#222139; }
[data-theme="dark"] blockquote.tip { background:#16312e; }
[data-theme="dark"] blockquote.warning { background:#382d19; }
blockquote > :last-child { margin-bottom:0; }

.toc { position:sticky; top:88px; max-height:calc(100dvh - 110px); overflow:auto; font-size:12px; line-height:1.5; padding-top:6px; }
.toc strong { display:block; margin-bottom:10px; color:var(--muted); font-size:12px; }
.toc a { display:block; color:var(--muted); padding:5px 0 5px 10px; border-left:1px solid var(--border); }
.toc a.sub { padding-left:20px; }
.toc a:hover { color:var(--accent); text-decoration:none; border-color:var(--accent); }
.pager { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-top:18px; }
.pager a { display:block; padding:16px 18px; background:var(--surface); border:1px solid var(--border); border-radius:12px; color:var(--text); }
.pager a:hover { border-color:var(--accent); text-decoration:none; }
.pager small { display:block; color:var(--accent); font-size:12px; margin-bottom:5px; }
.pager .next { grid-column:2; text-align:right; }
.pager .next .title { text-align:right; }
.overlay { display:none; }
body.collapsed .sidebar { transform:translateX(-100%); }
body.collapsed .main { margin-left:0; }

@media (max-width:1200px) {
  .layout { grid-template-columns:minmax(0,1fr); }
  .toc { display:none; }
  article { max-width:900px; width:100%; justify-content:self; }
  .content { width:100%; max-width:920px; justify-self:center; }
}
@media (max-width:800px) {
  .sidebar, body.collapsed .sidebar { transform:translateX(-100%); width:min(340px,88vw); visibility:hidden; }
  body.menu-open .sidebar { transform:translateX(0); visibility:visible; box-shadow:0 0 40px rgba(0,0,0,.25); }
  body.menu-open .overlay { display:block; position:fixed; inset:0; background:rgba(10,12,20,.5); z-index:20; }
  .main, body.collapsed .main { margin-left:0; }
  .topbar { padding:0 12px; height:56px; gap:8px; }
  .layout { padding:12px 10px 36px; }
  article { padding:22px 18px; border-radius:12px; }
  article > h1 { font-size:24px; }
  article > h1 + h1 { font-size:19px; }
  article h2 { font-size:20px; }
  body { font-size:15px; }
  .pager { grid-template-columns:1fr; }
  .pager .next { grid-column:1; }
  #desktop-toggle { display:none; }
}
@media (min-width:801px) { #mobile-toggle { display:none; } }
@media print {
  .sidebar,.topbar,.toc,.pager,.copy,.overlay,#progress { display:none !important; }
  .main { margin:0 !important; }
  .layout { display:block; padding:0; }
  article { border:0; box-shadow:none; padding:0; background:#fff; color:#000; }
  .codeblock,blockquote,tr { break-inside:avoid; }
  pre { white-space:pre-wrap; }
}
`;
const client = `
(() => {
  'use strict';
  const pages = JSON.parse(document.getElementById('course-data').textContent);
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const doc = document.documentElement;
  const media = window.matchMedia('(max-width: 800px)');
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k,v) { try { localStorage.setItem(k,v); } catch {} }
  };
  const urlFor = (p, a='') => '#/' + p.route.split('/').map(encodeURIComponent).join('/') + (a ? '?anchor=' + encodeURIComponent(a) : '');
  const routes = new Map();
  pages.forEach((p,i) => {
    p.index=i;
    routes.set(p.route,p);
    routes.set(p.file.replace(/\\.md$/,''),p);
  });

  function title(p) {
    return '<span class="fa" dir="rtl">' + esc(p.fa) + '</span>' +
      (p.en ? '<span class="en" dir="ltr">' + esc(p.en) + '</span>' : '');
  }
  function navLink(p, overview=false) {
    const content = overview
      ? '<span class="en only" dir="ltr" style="text-align:left">نمای کلی / Overview</span>'
      : title(p);
    return '<a href="' + esc(urlFor(p)) + '" data-page="' + p.index + '">' + content + '</a>';
  }

  let tree='', lastModule=null, refs=false;
  for (const p of pages) {
    if (p.module !== lastModule && lastModule) { tree += '</div></details>'; lastModule=null; }
    if (p.module) {
      if (p.module !== lastModule) {
        lastModule=p.module;
        tree += '<details class="module" data-module="' + esc(p.module) + '"><summary><span>' + title(p) + '</span></summary><div class="lessons">';
        tree += navLink(p,true);
      } else tree += navLink(p);
    } else {
      if (p.route && !refs) {
        refs=true;
        tree += '<div class="nav-label" dir="auto">مراجع / References</div>';
      }
      tree += navLink(p);
      if (!p.route) tree += '<div class="nav-label" dir="auto">ماژول‌های دوره / Modules</div>';
    }
  }
  if (lastModule) tree += '</div></details>';
  $('tree').innerHTML=tree;

  function themeUI() {
    const dark=doc.dataset.theme==='dark';
    $('theme').innerHTML=dark ? '☀ <span>روشن / Light</span>' : '☾ <span>تیره / Dark</span>';
    $('theme').setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
    $('theme').setAttribute('aria-pressed',String(dark));
  }
  $('theme').addEventListener('click',()=>{
    doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';
    storage.set('grok-tuts-theme',doc.dataset.theme);
    themeUI();
  });
  themeUI();

  function setMenu(open) {
    document.body.classList.toggle('menu-open',open);
    updateMenuA11y();
  }
  function updateMenuA11y() {
    const open=media.matches ? document.body.classList.contains('menu-open') : !document.body.classList.contains('collapsed');
    for(const id of ['mobile-toggle','desktop-toggle']) $(id).setAttribute('aria-expanded',String(open));
    $('sidebar').inert=!open;
  }
  if(storage.get('grok-tuts-sidebar')==='collapsed') document.body.classList.add('collapsed');
  $('mobile-toggle').addEventListener('click',()=>setMenu(!document.body.classList.contains('menu-open')));
  $('desktop-toggle').addEventListener('click',()=>{
    const collapsed=document.body.classList.toggle('collapsed');
    storage.set('grok-tuts-sidebar',collapsed?'collapsed':'open');
    updateMenuA11y();
  });
  $('overlay').addEventListener('click',()=>setMenu(false));
  media.addEventListener('change',()=>{setMenu(false); updateMenuA11y();});

  function normalize(s) {
    return String(s).toLowerCase()
      .replace(/[\\u200c\\u200d\\u200e\\u200f\\u064b-\\u065f\\u0670\\u0640]/g,'')
      .replace(/[يى]/g,'ی').replace(/ك/g,'ک')
      .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
      .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
  }

  // Extract readable text once, preserving block boundaries.
  for(const p of pages) {
    const t=document.createElement('template');
    const fragment=t.content;
    t.innerHTML=p.html;
    t.content.querySelectorAll('.copy,.heading-anchor,.codehead span').forEach(e=>e.remove());
    t.content.querySelectorAll('p,li,h1,h2,h3,h4,h5,h6,pre,td,th,blockquote,div').forEach(e=>e.append('\\n'));
    p.text=fragment.textContent.replace(/[\\u200e\\u200f]/g,'').replace(/\\s+/g,' ').trim();
    p.search=normalize(p.text);
    p.searchTitle=normalize(p.fa+' '+p.en+' '+p.file);
  }

  function snippet(p,terms) {
    // Find a readable excerpt; fall back to the matching original word for normalized queries.
    const n=p.search;
    let at=-1;
    for(const term of terms) {
      const found=n.indexOf(term);
      if(found>=0 && (at<0 || found<at)) at=found;
    }
    if(at<0) return '';
    let start=Math.max(0,at-65), end=Math.min(p.text.length,at+190);
    // Normalized offsets can differ slightly when Persian half-spaces are removed.
    const text=p.text.slice(start,end);
    let html=esc(text);
    for(const term of terms) {
      if(!term) continue;
      const safe=esc(term).replace(/[.*+?^$|(){}[\\]\\\\]/g,'\\\\$&');
      const parts=html.split(/(<[^>]+>)/g);
      html=parts.map(part=>part.startsWith('<')?part:part.replace(new RegExp(safe,'gi'),m=>'<mark>'+m+'</mark>')).join('');
    }
    return (start?'… ':'')+html+(end<p.text.length?' …':'');
  }

  function search() {
    const q=$('search').value.trim();
    if(!q) {
      $('tree').hidden=false;
      $('results').hidden=true;
      $('results').innerHTML='';
      return;
    }
    const terms=normalize(q).split(/\\s+/).filter(Boolean);
    const found=[];
    for(const p of pages) {
      const hay=p.searchTitle+' '+p.search;
      if(!terms.every(t=>hay.includes(t))) continue;
      let score=0;
      for(const t of terms) {
        if(p.searchTitle.includes(t)) score+=20;
        let pos=0,count=0;
        while((pos=p.search.indexOf(t,pos))!==-1 && count<30){count++;pos+=t.length;}
        score+=count;
      }
      found.push({p,score});
    }
    found.sort((a,b)=>b.score-a.score || a.p.index-b.p.index);
    $('tree').hidden=true;
    $('results').hidden=false;
    $('results').innerHTML='<div class="nav-label" dir="auto">'+found.length+' نتیجه / '+found.length+' result'+(found.length===1?'':'s')+'</div>'+
      (found.length ? found.map(({p})=>'<a class="search-result '+(current===p?'active':'')+'" href="'+esc(urlFor(p))+'" data-page="'+p.index+'">'+title(p)+
        '<span class="snippet" dir="auto">'+snippet(p,terms)+'</span></a>').join('') :
        '<p dir="auto" style="padding:12px;font-size:13px">نتیجه‌ای پیدا نشد.<br>No matching pages.</p>');
  }
  $('search').addEventListener('input',search);
  $('search').addEventListener('keydown',e=>{
    if(e.key==='Enter') {
      const first=$('results').querySelector('a');
      if(first) { location.hash=first.getAttribute('href'); setMenu(false); }
    }
    if(e.key==='Escape') { $('search').value=''; search(); }
  });

  function decode(s) { try{return decodeURIComponent(s);}catch{return s;} }
  let current=null;

  function parseHash() {
    const raw=location.hash;
    if(!raw || raw==='#' || raw==='#/') return {page:pages[0],anchor:''};
    if(raw.startsWith('#/')) {
      const value=raw.slice(2);
      let [r,a='']=value.split('?anchor=');
      // Also accept #/route#anchor.
      if(a==='' && r.includes('#')) { const ix=r.indexOf('#'); a=r.slice(ix+1); r=r.slice(0,ix); }
      r=r.split('/').map(decode).join('/').replace(/\\/$/,'');
      return {page:routes.get(r)||null,anchor:decode(a)};
    }
    const anchor=decode(raw.slice(1));
    if(current && current.anchors.includes(anchor)) return {page:current,anchor};
    return {page:null,anchor:''};
  }

  function render() {
    const {page,anchor}=parseHash();
    setMenu(false);
    if(!page) {
      current=null;
      $('article').innerHTML='<h1 dir="rtl">صفحه پیدا نشد</h1><p dir="ltr">Page not found. <a href="#/">Return to the course overview</a>.</p>';
      $('pager').innerHTML=''; $('toc').innerHTML=''; $('breadcrumb').textContent='';
      document.querySelectorAll('#tree a').forEach(a=>{a.classList.remove('active');a.removeAttribute('aria-current');});
      return;
    }
    current=page;
    const module=page.module ? pages.find(p=>p.module===page.module) : null;
    const words=page.text.split(/\\s+/).length;
    const minutes=Math.max(1,Math.ceil(words/200));
    $('article').innerHTML='<div class="page-meta"><span dir="auto">'+esc(module ? (module===page?'Module '+page.module.slice(0,2):module.en) : (page.route?'Reference':'Course overview'))+
      '</span><span>'+(page.index+1)+' / '+pages.length+' · '+minutes+' min</span></div>'+page.html;
    document.title=(page.en||page.fa)+' | Grok CLI Tutorial';
    $('breadcrumb').textContent=page.en||page.fa;
    $('breadcrumb').dir='auto';

    document.querySelectorAll('#nav a[data-page]').forEach(a=>{
      const active=Number(a.dataset.page)===page.index;
      a.classList.toggle('active',active);
      if(active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('details.module').forEach(d=>{
      const active=d.dataset.module===page.module;
      d.classList.toggle('current',active);
      if(active) d.open=true;
    });

    const prev=pages[page.index-1], next=pages[page.index+1];
    $('pager').innerHTML=
      (prev?'<a class="prev" rel="prev" href="'+esc(urlFor(prev))+'"><small>← قبلی / Previous</small><span style="display:block" dir="auto">'+esc(prev.en||prev.fa)+'</span><span style="display:block" dir="rtl">'+esc(prev.fa)+'</span></a>':'')+
      (next?'<a class="next" rel="next" href="'+esc(urlFor(next))+'"><small>بعدی / Next →</small><span style="display:block" dir="auto">'+esc(next.en||next.fa)+'</span><span style="display:block" dir="rtl">'+esc(next.fa)+'</span></a>':'');

    const headings=page.headings.filter(h=>h.level===2||h.level===3);
    $('toc').innerHTML=headings.length?'<strong dir="auto">در این صفحه / On this page</strong>'+headings.map(h=>
      '<a class="'+(h.level===3?'sub':'')+'" href="'+esc(urlFor(page,h.id))+'" dir="auto">'+esc(h.title)+'</a>').join(''):'';

    const target=anchor?document.getElementById(anchor):null;
    if(target && $('article').contains(target)) target.scrollIntoView({block:'start'});
    else window.scrollTo(0,0);

    const active=$('tree').querySelector('a.active');
    if(active && !media.matches) {
      const nav=$('nav'), ar=active.getBoundingClientRect(), nr=nav.getBoundingClientRect();
      if(ar.top<nr.top || ar.bottom>nr.bottom) nav.scrollTop += ar.top-nr.top-nr.height/3;
    }
    progress();
  }

  window.addEventListener('hashchange',render);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a && a.getAttribute('href')?.startsWith('#/')) {
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0) return;
      setMenu(false);
      if(a.getAttribute('href')===location.hash || (a.getAttribute('href')==='#/'&&!location.hash)) {
        e.preventDefault(); render();
      }
    }
    const copy=e.target.closest('.copy');
    if(copy) copyCode(copy);
  });

  async function copyCode(button) {
    const code=button.closest('.codeblock').querySelector('pre code').textContent;
    let ok=false;
    try {
      if(navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code); ok=true;
      }
    } catch {}
    if(!ok) {
      const area=document.createElement('textarea');
      area.value=code; area.setAttribute('readonly','');
      area.style.position='fixed'; area.style.opacity='0';
      document.body.appendChild(area); area.select();
      try{ok=document.execCommand('copy');}catch{}
      area.remove(); button.focus();
    }
    button.textContent=ok?'کپی شد / Copied ✓':'Copy failed';
    clearTimeout(button._timer);
    button._timer=setTimeout(()=>button.textContent='کپی / Copy',1800);
  }

  document.addEventListener('keydown',e=>{
    const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)||document.activeElement.isContentEditable;
    if((e.key==='/'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')) {
      e.preventDefault();
      if(media.matches)setMenu(true);
      else if(document.body.classList.contains('collapsed')) {
        document.body.classList.remove('collapsed');
        storage.set('grok-tuts-sidebar','open');
        updateMenuA11y();
      }
      $('search').focus(); $('search').select();
    } else if(e.key==='Escape') setMenu(false);
  });

  function progress() {
    const max=document.documentElement.scrollHeight-window.innerHeight;
    $('progress').style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+'%';
  }
  window.addEventListener('scroll',progress,{passive:true});
  $('count').textContent=pages.length+' صفحه · '+pages.length+' pages · Offline';
  updateMenuA11y();
  render();
})();
`;

const data = pages.map(({file,route,module,html,fa,en,headings,anchors}) =>
  ({file,route,module,html,fa,en,headings,anchors:[...anchors]}));
const json = JSON.stringify(data).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');

const html = '<!DOCTYPE html>\n<html lang="en" data-theme="light">\n<head>\n<meta charset="utf-8">\n' +
'<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: https: http:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; font-src data:;">\n' +
'<title>Grok CLI Tutorial</title>\n' +
'<link rel="icon" href="data:,">\n' +
'<script>try{var t=localStorage.getItem("grok-tuts-theme");document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}catch(e){}<\/script>\n' +
'<style>' + css + '</style>\n</head>\n<body>\n' +
'<div id="progress"></div>\n<div class="overlay" id="overlay"></div>\n' +
'<aside class="sidebar" id="sidebar" aria-label="Course navigation">\n' +
'<a class="brand" href="#/"><span class="logo">&gt;_</span><span><strong>Grok CLI</strong><small>دوره عملی دوزبانه · Bilingual Course</small></span></a>\n' +
'<div class="searchbox"><input id="search" type="search" dir="auto" placeholder="جستجو در دوره / Search…" aria-label="جستجو / Search course" autocomplete="off"><span class="search-hint">برای جستجو / یا Ctrl+K را بزنید · Press / to search</span></div>\n' +
'<nav id="nav" class="nav" aria-label="Lessons"><div id="tree"></div><div id="results" aria-live="polite" hidden></div></nav>\n' +
'<div class="sidebar-foot" id="count"></div></aside>\n' +
'<div class="main"><header class="topbar">' +
'<button class="iconbtn" id="desktop-toggle" type="button" aria-controls="sidebar" aria-label="Toggle sidebar" title="نمایش یا پنهان کردن فهرست / Toggle sidebar">☰</button>' +
'<button class="iconbtn" id="mobile-toggle" type="button" aria-controls="sidebar" aria-label="Toggle sidebar">☰</button>' +
'<div id="breadcrumb"></div><button class="iconbtn" id="theme" type="button"></button>' +
'</header><main class="layout"><div class="content"><article id="article"><noscript>برای نمایش دوره، JavaScript را فعال کنید. Enable JavaScript to read this course.</noscript></article><nav class="pager" id="pager" aria-label="Previous and next lesson"></nav></div>' +
'<aside class="toc" id="toc" aria-label="On this page"></aside></main></div>\n' +
'<script id="course-data" type="application/json">' + json + '<\/script>\n' +
'<script>' + client + '<\/script>\n</body>\n</html>\n';

if (warnings.length) {
  for (const w of warnings) console.error('Warning: ' + w);
}
fs.writeFileSync(path.join(root,'index.html'), html, 'utf8');
console.log('Built index.html: ' + pages.length + ' pages, ' + (Buffer.byteLength(html)/1024).toFixed(0) + ' KiB.');
