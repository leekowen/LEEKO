# Loon 规则集

规则首页：https://leekowen.github.io/leeko-/loon-rules/

| 规则 | 导入 Loon | 复制链接 |
| --- | --- | --- |
| Stitch | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-rules%2Fstitch.list) | 在[规则首页](https://leekowen.github.io/leeko-/loon-rules/)点击“复制规则链接” |
| Chery | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-rules%2FChery.list) | 在[规则首页](https://leekowen.github.io/leeko-/loon-rules/)点击“复制规则链接” |
| Muse | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-rules%2Fmuse.list) | 在[规则首页](https://leekowen.github.io/leeko-/loon-rules/)点击“复制规则链接” |
| Meta（整合） | [一键导入](https://www.nsloon.com/openloon/import?rules=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-rules%2FMeta.list) | 在[规则首页](https://leekowen.github.io/leeko-/loon-rules/)点击“复制规则链接” |

## 使用说明

- 规则不预设策略名称，导入后可按自己的配置指定策略。
- `stitch.list` 仅包含 `stitch.withgoogle.com`；`Chery.list` 匹配 `chery.com` 及其子域名。
- `muse.list` 匹配 Meta Muse 的 `muse.ai` 及其子域名，以及云电脑入口 `hatch.metaaivm.com`。
- `Meta.list` 合并 Facebook / Instagram / WhatsApp / Threads 的域名与 IP 规则（共 581 条，去重），不预设策略；建议配置统一指定 `policy=Meta服务`。
- 规则文件为公开内容，请勿在其中提交令牌、订阅链接、个人账号或其他敏感信息。
