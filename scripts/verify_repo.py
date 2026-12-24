#!/usr/bin/env python3
"""Read-only consistency checks for the leeko- repository.

Runs 8 error checks that must all pass, and reports 2 known documentation
warnings (F-2, F-3) that do NOT affect the exit status.

Exit code is 0 iff every error check passes. The script never writes files,
never opens network connections and never modifies any rule/icon/link.

Usage:
    python3 scripts/verify_repo.py
"""

import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

# Resolve paths from the script location so the script works from any cwd.
REPO = Path(__file__).resolve().parent.parent
ICONS_DIR = REPO / "icons" / "app"
ICON_JSON = REPO / "Other" / "leeko-icons.json"
ICON_INDEX = ICONS_DIR / "index.html"
RULES_DIR = REPO / "loon-rules"
RULES_INDEX = RULES_DIR / "index.html"
RULES_README = RULES_DIR / "README.md"
ROOT_README = REPO / "README.md"

errors = []   # (id, message)
warnings = []  # (id, message)


def fail(cid, msg):
    errors.append((cid, msg))


def warn(cid, msg):
    warnings.append((cid, msg))


def read_text(path):
    return path.read_text(encoding="utf-8")


def load_icon_data():
    return json.loads(read_text(ICON_JSON))


def list_files():
    return sorted(RULES_DIR.glob("*.list"), key=lambda p: p.name)


def rule_lines(list_file):
    """Return [(lineno, raw_line)] for non-comment, non-blank lines."""
    out = []
    for lineno, raw in enumerate(read_text(list_file).splitlines(), 1):
        stripped = raw.strip()
        if stripped and not stripped.startswith("#"):
            out.append((lineno, stripped))
    return out


def parse_rules_index(html):
    """Extract names, files and icon relative-paths from the rules array."""
    m = re.search(r"const rules\s*=\s*\[(.*?)\];", html, re.S)
    block = m.group(1) if m else ""
    names = re.findall(r"name:\s*'([^']*)'", block)
    files = re.findall(r"file:\s*'([^']+\.list)'", block)
    icons = re.findall(r"icon:\s*'([^']*)'", block)
    return names, files, icons


# ---------------------------------------------------------------------------
# Error checks
# ---------------------------------------------------------------------------

def check_1_icon_sets():
    """PNG set in icons/app/ == icon set in Other/leeko-icons.json."""
    cid = "1"
    pngs = {p.name for p in ICONS_DIR.glob("*.png")}
    try:
        data = load_icon_data()
        json_names = {item["name"] for item in data.get("icons", [])}
    except Exception as exc:  # noqa: BLE001 - report any parse problem as a failure
        fail(cid, "无法解析 %s: %s" % (ICON_JSON, exc))
        return
    if pngs == json_names:
        print("[PASS] 1. icons/app/ PNG 集合 == leeko-icons.json 图标集合 (%d 项)" % len(pngs))
    else:
        fail(cid, "PNG 与 JSON 图标集合不一致：仅在 PNG=%s，仅在 JSON=%s"
             % (sorted(pngs - json_names), sorted(json_names - pngs)))


def check_2_icon_urls():
    """Every JSON url is well-formed and its target file really exists."""
    cid = "2"
    try:
        icons = load_icon_data().get("icons", [])
    except Exception as exc:  # noqa: BLE001
        fail(cid, "无法解析 %s: %s" % (ICON_JSON, exc))
        return
    ok = True
    for item in icons:
        name = item.get("name", "")
        url = item.get("url", "")
        parsed = urlparse(url)
        if parsed.scheme != "https" or parsed.netloc != "raw.githubusercontent.com":
            fail(cid, "%s: url 不是有效的 GitHub Raw 直链: %s" % (name, url))
            ok = False
            continue
        # Path form: /<owner>/<repo>/<branch>/icons/app/<name>
        parts = [p for p in parsed.path.split("/") if p]
        if len(parts) < 5 or parts[3:5] != ["icons", "app"] or parts[5:] != [name]:
            fail(cid, "%s: url 路径与 icons/app/%s 不符: %s" % (name, name, parsed.path))
            ok = False
            continue
        if not (ICONS_DIR / name).is_file():
            fail(cid, "%s: url 指向的本地文件不存在: icons/app/%s" % (name, name))
            ok = False
    if ok:
        print("[PASS] 2. JSON 中 %d 条 url 格式正确且目标文件存在" % len(icons))


def check_3_icon_cards():
    """Each PNG has a card in icons/app/index.html whose URL matches JSON."""
    cid = "3"
    try:
        json_map = {i["name"]: i["url"] for i in load_icon_data().get("icons", [])}
    except Exception as exc:  # noqa: BLE001
        fail(cid, "无法解析 %s: %s" % (ICON_JSON, exc))
        return
    html = read_text(ICON_INDEX)
    cards = re.findall(r"<article class=\"card\"[^>]*>(.*?)</article>", html, re.S)
    card_map = {}
    for card in cards:
        m_src = re.search(r"<img[^>]*\bsrc=\"([^\"]+)\"", card)
        m_data = re.search(r"\bdata-url=\"([^\"]+)\"", card)
        if m_src:
            card_map[Path(m_src.group(1)).name] = (
                m_data.group(1).strip() if m_data else None
            )
    ok = True
    for name, expected_url in json_map.items():
        if name not in card_map:
            fail(cid, "%s: index.html 中缺少对应卡片" % name)
            ok = False
            continue
        if card_map[name] != expected_url:
            fail(cid, "%s: 卡片 data-url 与 JSON 不一致 (%r != %r)"
                 % (name, card_map[name], expected_url))
            ok = False
    if ok:
        print("[PASS] 3. %d 个 PNG 均有卡片且卡片 URL 与 JSON 一致" % len(json_map))


def check_4_rule_files():
    """rules index.html file <-> .list files <-> rules README references agree."""
    cid = "4"
    html = read_text(RULES_INDEX)
    _, index_files, _ = parse_rules_index(html)
    index_set = set(index_files)
    disk_set = {p.name for p in list_files()}
    # Decode %2F in import URLs so `stitch.list` is not captured as `2Fstitch.list`.
    readme_set = set(re.findall(r"([A-Za-z0-9_.-]+\.list)",
                                unquote(read_text(RULES_README))))
    if index_set == disk_set == readme_set and index_set:
        print("[PASS] 4. 规则页 file / .list 文件 / README 引用三者一致 (%s)"
              % sorted(index_set))
    else:
        fail(cid, "规则集三方不一致：index=%s，.list=%s，README=%s"
             % (sorted(index_set), sorted(disk_set), sorted(readme_set)))


def check_5_icon_relative_paths():
    """Every icon: relative path in rules index.html resolves under Pages."""
    cid = "5"
    html = read_text(RULES_INDEX)
    _, _, icons = parse_rules_index(html)
    ok = True
    for rel in icons:
        target = (RULES_DIR / rel).resolve()
        if REPO not in target.parents:
            fail(cid, "icon 相对路径越出仓库: %s" % rel)
            ok = False
        elif not target.is_file():
            fail(cid, "icon 相对路径无法解析到文件: %s -> %s" % (rel, target))
            ok = False
    if ok:
        print("[PASS] 5. %d 个 icon: 相对路径在 Pages 下可解析" % len(icons))


LOON_TYPES = {
    "DOMAIN", "DOMAIN-SUFFIX", "DOMAIN-KEYWORD", "DOMAIN-SET", "DOMAIN-LIST",
    "IP-CIDR", "IP-CIDR6", "IP-ASN", "GEOIP", "SRC-GEOIP", "IN-PORT",
    "SRC-PORT", "DEST-PORT", "PORT", "PROTOCOL", "NETWORK", "PROCESS-NAME",
    "PROCESS-PATH", "PROCESS-PATH-REGEX", "USER-AGENT", "URL-REGEX",
    "RULE-SET", "AND", "OR", "NOT", "IP-PORT", "SRC-IP", "DEST-IP",
    "DNS", "HOSTMATCH", "TLDMATCH", "SUBNET", "SSID", "WIFI", "LOCAL",
}


def check_6_list_syntax():
    """Every .list rule line follows Loon rule-type syntax."""
    cid = "6"
    total = 0
    ok = True
    for list_file in list_files():
        for lineno, line in rule_lines(list_file):
            total += 1
            parts = [p.strip() for p in line.split(",")]
            if parts[0] not in LOON_TYPES or len(parts) < 2 or not parts[1]:
                fail(cid, "%s:%d: 非法 Loon 规则行: %s"
                     % (list_file.relative_to(REPO), lineno, line))
                ok = False
    if ok:
        print("[PASS] 6. %d 条 .list 规则行均符合 Loon 规则类型语法" % total)


SENSITIVE_PATTERNS = [
    (r"(?i)\b(?:ss|ssr|vmess|vless|trojan|hysteria2?|tuic|shadowtls|snell)://",
     "代理订阅链接"),
    (r"(?i)\b(?:api[_-]?key|secret|access[_-]?token|auth[_-]?token|"
     r"private[_-]?key|password|passwd|pwd)\s*[:=]\s*[\"']?[A-Za-z0-9_.\-]{8,}",
     "密钥/令牌赋值"),
    (r"(?i)[?&](?:token|key|secret|password|access_token|api_key)=[A-Za-z0-9_.\-]{8,}",
     "URL 凭据参数"),
    (r"\b(?:gh[pousr]_[A-Za-z0-9]{20,}|xox[bpasr]-[A-Za-z0-9-]{10,}|"
     r"sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b", "已知令牌格式"),
    (r"\b[A-Fa-f0-9]{40,}\b", "长十六进制串（疑似密钥）"),
]


def check_7_no_secrets():
    """No subscription links / tokens / keys in published content."""
    cid = "7"
    scan = [ROOT_README, ICON_JSON, ICON_INDEX, RULES_INDEX, RULES_README]
    scan += list_files()
    findings = []
    for path in scan:
        if not path.is_file():
            continue
        for lineno, line in enumerate(read_text(path).splitlines(), 1):
            for pattern, label in SENSITIVE_PATTERNS:
                if re.search(pattern, line):
                    findings.append("%s:%d (%s)" % (path.relative_to(REPO), lineno, label))
    if not findings:
        print("[PASS] 7. 未发现订阅链接 / 令牌 / 密钥等敏感信息")
    else:
        fail(cid, "发现疑似敏感信息：%s" % "; ".join(findings))


CATEGORIES = {
    "games": "游戏",
    "ai": "AI与创作",
    "tools": "网络与工具",
    "media": "媒体",
    "auto": "汽车",
}
LABEL_TO_SLUG = {label: slug for slug, label in CATEGORIES.items()}


def check_8_icon_categories():
    """Icon categories agree across leeko-icons.json, index.html and README."""
    cid = "8"
    try:
        icons = load_icon_data().get("icons", [])
    except Exception as exc:  # noqa: BLE001
        fail(cid, "无法解析 %s: %s" % (ICON_JSON, exc))
        return
    json_map = {}
    for item in icons:
        slug = item.get("category")
        if slug not in CATEGORIES:
            fail(cid, "%s: JSON category 无效或缺失: %r" % (item.get("name"), slug))
            continue
        json_map[item["name"]] = slug

    html = read_text(ICON_INDEX)
    html_map = {}
    for attrs, body in re.findall(r"<article class=\"card\"([^>]*)>(.*?)</article>", html, re.S):
        m_src = re.search(r"<img[^>]*\bsrc=\"([^\"]+)\"", body)
        m_cat = re.search(r"\bdata-category=\"([^\"]+)\"", attrs)
        if not m_src:
            continue
        name = Path(m_src.group(1)).name
        slug = m_cat.group(1) if m_cat else None
        if slug not in CATEGORIES:
            fail(cid, "%s: 页面卡片 data-category 无效或缺失: %r" % (name, slug))
            continue
        html_map[name] = slug

    filter_slugs = set(re.findall(r"\bdata-filter=\"([^\"]+)\"", html)) - {"all"}
    if filter_slugs != set(CATEGORIES):
        fail(cid, "页面分类筛选按钮与分类清单不一致：页面=%s，清单=%s"
             % (sorted(filter_slugs), sorted(CATEGORIES)))

    readme_map = {}
    last_order = -1
    sorted_ok = True
    for line in read_text(ROOT_README).splitlines():
        m = re.match(
            r"\|\s*<img[^>]*\bsrc=\"([^\"]+)\"[^>]*>\s*\|\s*([^|]*?)\s*\|\s*"
            r"([^|]*?)\s*\|\s*`([^`]+)`\s*\|",
            line,
        )
        if not m:
            continue
        name = Path(m.group(4)).name
        label = m.group(3)
        slug = LABEL_TO_SLUG.get(label)
        if slug is None:
            fail(cid, "%s: README 分类无效: %r" % (name, label))
            continue
        readme_map[name] = slug
        order = list(CATEGORIES).index(slug)
        if order < last_order:
            sorted_ok = False
        last_order = order
    if not sorted_ok:
        fail(cid, "README 图标表未按分类顺序排序")

    if json_map and json_map == html_map == readme_map:
        print("[PASS] 8. 图标分类三方一致（JSON / 页面 / README，共 %d 项）" % len(json_map))
    else:
        fail(cid, "图标分类三方不一致：JSON=%s，页面=%s，README=%s"
             % (sorted(json_map.items()), sorted(html_map.items()), sorted(readme_map.items())))


# ---------------------------------------------------------------------------
# Warnings (non-fatal)
# ---------------------------------------------------------------------------

def warn_f2():
    """'共 N 条规则' shows rules.length (rule sets), not total rule lines."""
    html = read_text(RULES_INDEX)
    lines = html.splitlines()
    intro_idx = next((i for i, ln in enumerate(lines, 1) if "条规则" in ln), None)
    if intro_idx is None or "rule-count" not in html or "rules.length" not in html:
        return
    _, files, _ = parse_rules_index(html)
    rule_sets = len(files)
    total_lines = sum(len(rule_lines(f)) for f in list_files() if f.name in files)
    if rule_sets == total_lines:
        return
    per_file = {f.name: len(rule_lines(f)) for f in list_files() if f.name in files}
    detail = ", ".join("%s=%d" % (k, v) for k, v in sorted(per_file.items()))
    warn("F-2", "loon-rules/index.html:%d 文案“共 N 条规则”由 :%d 的 rules.length=%d 填充"
         "（实为 %d 个规则集），但 .list 规则行共 %d 条 (%s)。"
         % (intro_idx,
            next((i for i, ln in enumerate(lines, 1) if "rules.length" in ln), 0),
            rule_sets, rule_sets, total_lines, detail))


def warn_f3():
    """Header comment type counts disagree with actual rule types in a .list."""
    header_re = re.compile(r"^#\s*([A-Z][A-Z0-9-]*)\s*:\s*(\d+)\s*$")
    for list_file in list_files():
        lines = read_text(list_file).splitlines()
        actual = {}
        declared = []
        for lineno, raw in enumerate(lines, 1):
            stripped = raw.strip()
            m = header_re.match(stripped)
            if m:
                declared.append((lineno, m.group(1), int(m.group(2))))
            elif stripped and not stripped.startswith("#"):
                typ = stripped.split(",", 1)[0].strip()
                actual[typ] = actual.get(typ, 0) + 1
        for lineno, typ, count in declared:
            if actual.get(typ, 0) != count:
                actual_desc = ", ".join("%s %d 条" % (k, v)
                                        for k, v in sorted(actual.items())) or "无规则行"
                warn("F-3", "%s:%d 头注释声明“# %s: %d”，但实际 %s。"
                     % (list_file.relative_to(REPO), lineno, typ, count, actual_desc))


def main():
    print("=" * 60)
    print("leeko- 仓库一致性校验（只读）")
    print("=" * 60)

    for check in (
        check_1_icon_sets,
        check_2_icon_urls,
        check_3_icon_cards,
        check_4_rule_files,
        check_5_icon_relative_paths,
        check_6_list_syntax,
        check_7_no_secrets,
        check_8_icon_categories,
    ):
        check()

    warn_f2()
    warn_f3()

    print("-" * 60)
    if warnings:
        print("告警 (WARNING，不判失败):")
        for cid, msg in warnings:
            print("  [WARN %s] %s" % (cid, msg))
    else:
        print("告警 (WARNING，不判失败): 无")

    print("-" * 60)
    if errors:
        print("错误检查: %d/8 通过，%d 项失败:" % (8 - len(errors), len(errors)))
        for cid, msg in errors:
            print("  [FAIL %s] %s" % (cid, msg))
        print("=" * 60)
        print("结果: 失败")
        return 1

    print("错误检查: 8/8 全部通过")
    print("=" * 60)
    print("结果: 通过（错误检查全过，%d 项告警不影响退出码）" % len(warnings))
    return 0


if __name__ == "__main__":
    sys.exit(main())
