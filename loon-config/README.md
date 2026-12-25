# LEEKO 公共 Loon 配置

一份不含任何节点订阅与个人信息的公共 Loon 配置模板：分流规则全部引用开源规则集，插件只引用本仓库自有插件。导入后填入你自己的机场订阅即可使用。

## 导入方法

1. 复制配置直链：

   ```text
   https://raw.githubusercontent.com/leekowen/leeko-/main/loon-config/LEEKO.lcf
   ```

2. Loon → 配置 → 右上角 ＋ → 从 URL 添加，粘贴上面的链接。
3. **先填自己的节点**：在「节点」里添加你的机场订阅，再把配置里各地区 AUTO 组（新加坡 / 香港 / 台湾 / 日本 / 韩国 / 美国）的占位 `DIRECT` 换成你的订阅节点或节点筛选组。不填节点时所有代理组都走直连，海外服务无法访问。
4. 在 Loon 设置里生成并信任 MitM CA 证书，插件才能生效。

## 分组说明

| 分组 | 用途 |
| --- | --- |
| 海外APP | 手动选择（默认新加坡 AUTO）；无专门分组的海外规则集都绑这里 |
| 全球 AUTO | 仅供 FINAL 兜底 |
| OpenAi / Claude / Muse | AI 服务专门组 |
| YouTube / Netflix / Telegram / Instagram / Spotify / Tiktok | 流媒体与社交专门组 |

## AI 覆盖清单

OpenAI ChatGPT、Claude、Meta AI（muse.list）、Copilot、Gemini、JetBrains AI（以上为 blackmatrix7 规则集或本仓库规则）；Perplexity、Mistral AI、Grok / xAI 无现成规则集，用本地 `DOMAIN-SUFFIX` 规则绑海外APP。

## 插件

配置只引用本仓库自有插件：京东养车去广告、汽水音乐去广告。其余去广告 / 签到插件请按需自行添加，本配置不打包任何第三方插件内容。

## 引用来源与感谢

- **blackmatrix7 / ios_rule_script**（https://github.com/blackmatrix7/ios_rule_script ，GPL-2.0）：本配置的全部远程分流规则集（OpenAI、Claude、Copilot、Gemini、Jetbrains、YouTube、Netflix、Telegram 等）均引用其 Loon 规则，版权归原作者，感谢长期维护。
- **可莉 Kelee**：原个人配置的分组思路与插件生态参考。其插件中心已转为加密插件 / 暂停公开更新，**本配置不包含、不搬运、不索引可莉的任何插件内容**，请尊重作者的使用规则。
- **杏九仓库**（https://xingjiu29.github.io/XinG9/ ）：本仓库插件的开关（Argument）设计模式参考，感谢分享。
- **fmz200 / wool_scripts**：签到类插件的常见来源（如需签到插件可自行单挑添加），感谢维护。

## 声明

- 本配置不包含任何节点订阅、账号与个人信息；示例订阅链接为占位符，不可直接使用。
- 规则与插件版权归各自原作者；本仓库仅做引用与自有插件维护。
- 使用前请确认符合你所在地区的法律法规与各服务条款。
