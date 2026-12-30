# Loon 规则集

规则首页：https://leekowen.github.io/LEEKO/rules/

| 规则 | 导入 Loon | 复制链接 |
| --- | --- | --- |
| Stitch | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fstitch.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| Chery | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2FChery.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| Epic | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fepic.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| Muse | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fmuse.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| Honor of Kings | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fhonorofkings.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| Antigravity | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fantigravity.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| Club SIM | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fclubsim.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |
| MLBB | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Frules%2Floon%2Fmlbb.list) | 在[规则首页](https://leekowen.github.io/LEEKO/rules/)点击“复制规则链接” |

## 使用说明

- 规则不预设策略名称，导入后可按自己的配置指定策略。
- `stitch.list` 共 3 条：网站 `stitch.withgoogle.com`、MCP/API `stitch.googleapis.com`、Labs Tailwind `labstailwind.pa.googleapis.com`；`Chery.list` 匹配 `chery.com` 及其子域名。
- `muse.list` 共 11 条规则：9 条 DOMAIN-SUFFIX 匹配 `meta.com`、`cdninstagram.com`、`fbcdn.net`、`facebook.com`、`muse.ai`、`meta.ai`、`metaaivm.com`、`museai.com`、`ecto1.ai`，另有 2 条 DOMAIN 精确匹配 `meta-ohttp-config-prod.fastly-edge.com` 与 `meta-ohttp-relay-prod.fastly-edge.com`；`hatch.metaaivm.com` 未在列表中显式出现。
- `epic.list` 共 3 条 DOMAIN-SUFFIX 规则：`epicgames.com`、`epicgames.dev`、`unrealengine.com`。商店安全验证域名 `challenges.cloudflare.com` 是 Cloudflare 公用验证域名，不在本集内，现由 fmz OpenAI 规则集分流到 OpenAi 分组；因此 Epic 分组必须与 OpenAI 分组保持同一地区/出口（如同选新加坡 AUTO），否则主站与验证出口不一致会被 Epic 风控拦截。不要把该验证域名加入本集，ChatGPT 等网站共用它，加入后其验证会跟着 Epic 分组走。
- `honorofkings.list` 共 8 条规则：王者荣耀国际服登录域名 `honorofkings.com`、`levelinfinite.com`，游戏域名 `intlgame.com`、`sgameglobal.com`，归因域名 `appsflyersdk.com`，及服务器 IP 段 `183.192.65.101/16`、`43.132.55.55/16`。建议绑独立分组、节点先选香港。注意服务器 IP 段排在 GEOIP CN 直连或 WeChat IP-ASN 直连之后会被抢先直连，订阅后请把本集移到靠前位置并验证 IP 命中。
- `antigravity.list` 共 11 条规则：Google Antigravity 官网 `antigravity.google`、`antigravity.google.com`，开关域名 `antigravity-unleash.goog`，云端代码接口 `cloudcode-pa`、`daily-cloudcode-pa`、`aicode`、`businessaicode`、`cloudaicompanion`、`generativelanguage`（均为 googleapis.com 子域名），及 2 个 run.app 自动更新域名。建议绑独立分组、节点选新加坡/美国（Gemini API 不支持香港），与 Google 服务/Gemini 同地区；共用登录域名故意不绑。Google 规则集的 google 关键词与 googleapis.com 后缀会抢先命中，订阅后请把本集移到 Google 规则集之前。
- `clubsim.list` 共 4 条 DOMAIN-SUFFIX 规则：Club SIM 官网 `clubsim.com.hk`、csl 官方域名 `hkcsl.com`（含实名登记 rnr 子域名）、香港电讯 `hkt.com`（My HKT 账户站 cs.hkt.com 可管理 Club Sim；为 HKT 共用域名，Now TV 等也会跟随）、The Club 会员 `theclub.com.hk`。建议绑独立分组、节点选香港；`pccw.com` 范围过宽故意不收，App 接口域名未见公开文档，后缀已覆盖子域名。
- `mlbb.list` 共 4 条规则：官网/账号 `mobilelegends.com`、`moonton.com`，资源 CDN `mlbb.mob.com`，及游戏服务器 IP 段 `47.252.0.0/16`。建议绑独立分组、节点按区服选台湾/新加坡/香港；IP 段须排在 GEOIP/微信直连集之前并验证命中。对局服务器 IP 未经真机抓包验证，异常需抓包补段。
- 规则文件为公开内容，请勿在其中提交令牌、订阅链接、个人账号或其他敏感信息。
