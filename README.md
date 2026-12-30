# LEEKO · Loon / Surge 图标库、规则集与插件

个人维护的 Loon / Surge 图标库、Loon 分流规则集和 Loon / Surge 插件（插件均分两版，能做的都做双版）。所有图标与规则均可通过公开直链远程引用，更新后自动生效，无需手动下载。

## 🌐 在线页面

| 页面 | 地址 | 用途 |
| --- | --- | --- |
| App 图标库 | <https://leekowen.github.io/LEEKO/plugins/#/icons> | 圆角原图预览，直链见下 |
| Loon 规则集 | <https://leekowen.github.io/LEEKO/plugins/#/rules> | 一键导入 Loon，或复制规则链接 |
| Loon / Surge 插件 | <https://leekowen.github.io/LEEKO/plugins/#/> | 一键导入 Loon，或复制 Surge 模块链接 |

> 页面更新后如仍显示旧版，多为浏览器 / GitHub Pages 缓存，强制刷新（Cmd/Ctrl + Shift + R）或稍等几分钟即可。

## 🎨 图标库

图标为圆角原图，预览见 [`icons/`](icons/) 目录。

图标直链格式（把文件名换成需要的即可）：

```text
https://raw.githubusercontent.com/leekowen/leeko-/main/icons/<文件名>.png
```

也可以把整个图标集订阅进支持图标集的客户端：[`Other/leeko-icons.json`](Other/leeko-icons.json)

## 📋 规则集

| 规则 | 说明 | 文件 |
| --- | --- | --- |
| Stitch | Google Stitch 网站分流 | [`stitch.list`](rules/loon/stitch.list) |
| Chery | 奇瑞官网及其子域名分流 | [`Chery.list`](rules/loon/Chery.list) |
| Epic | Epic Games 商店、账号与 Unreal Engine 官网分流；验证域名公用、走 OpenAI 分流，Epic 分组须与 OpenAI 分组同地区/出口 | [`epic.list`](rules/loon/epic.list) |
| Muse | Meta Muse 及其云电脑入口分流 | [`muse.list`](rules/loon/muse.list) |
| Honor of Kings | 王者荣耀国际服登录/游戏域名与服务器 IP 分流；IP 段须排在 GEOIP/微信直连集之前 | [`honorofkings.list`](rules/loon/honorofkings.list) |
| Antigravity | Google Antigravity 官网、云端代码接口与更新域名分流；须排在 Google.list 之前，节点选新加坡/美国 | [`antigravity.list`](rules/loon/antigravity.list) |
| Club SIM | 香港 Club SIM（HKT/csl）官网、实名登记、My HKT 账户与 The Club 会员域名分流；建议绑独立分组选香港 | [`clubsim.list`](rules/loon/clubsim.list) |
| MLBB | Mobile Legends: Bang Bang 官网/账号域名、资源 CDN 与游戏服务器 IP 分流；建议绑独立分组，节点按区服选台湾/新加坡/香港，IP 段须排在直连集之前 | [`mlbb.list`](rules/loon/mlbb.list) |

规则不预设策略名称，导入后按自己的配置指定策略。详情见 [`rules/README.md`](rules/README.md)，或直接到[规则集页面](https://leekowen.github.io/LEEKO/rules/)一键导入。

## 🔌 插件

| 插件 | 说明 | 文件 |
| --- | --- | --- |
| 汽水音乐去广告（Muse版） | 拦截字节穿山甲广告 SDK 域名，针对汽水音乐开屏/弹窗广告 | [`SodaMusic_Muse.plugin`](plugins/loon/SodaMusic_Muse.plugin) · [`SodaMusic_Muse.sgmodule`](plugins/surge/SodaMusic_Muse.sgmodule) |

| 京东养车去广告（LEEKO版） | v5 硬移除开屏与首页悬浮（dongJianFloor）广告，弹窗一并删除，底部精选可开关 | [`JDYangche_Muse.plugin`](plugins/loon/JDYangche_Muse.plugin) · [`JDYangche_Muse.sgmodule`](plugins/surge/JDYangche_Muse.sgmodule) |
| 新出行去广告（LEEKO版） | 硬移除开屏广告：自有接口请求阶段截断、响应兜底清空，含次日预取阻断 | [`Xinchuxing_Muse.plugin`](plugins/loon/Xinchuxing_Muse.plugin) · [`Xinchuxing_Muse.sgmodule`](plugins/surge/Xinchuxing_Muse.sgmodule) |
| 云鲸智能去广告（LEEKO版） | 硬移除开屏广告位与设备首页弹窗推广，首页/个人中心banner可开关 | [`Narwal_Muse.plugin`](plugins/loon/Narwal_Muse.plugin) · [`Narwal_Muse.sgmodule`](plugins/surge/Narwal_Muse.sgmodule) |
| 小黑盒签到（LEEKO版） | 每日自动签到并核对任务列表，签到时间可配置（默认 09:30）；引用原版 6otho/Loon_tool、Surge 转换参考 zhiaon/Modules，修复重写 | [`HeyboxCheckin_Muse.plugin`](plugins/loon/HeyboxCheckin_Muse.plugin) · [`HeyboxCheckin_Muse.sgmodule`](plugins/surge/HeyboxCheckin_Muse.sgmodule) |

详情见 [`plugins/README.md`](plugins/README.md)，或直接到[插件页面](https://leekowen.github.io/LEEKO/plugins/)一键导入。

## ⚙️ 公共配置

[`config/loon/LEEKO-iOS.lcf`](config/loon/LEEKO-iOS.lcf)：不含节点订阅与个人信息的公共 Loon 配置模板，规则引用 blackmatrix7 开源规则集，插件只保留通用件。导入方法、分组说明与引用来源见 [`config/README.md`](config/README.md)。

## 🛠 使用方法

**Loon 策略组图标**——在策略组配置末尾加 `img-url`：

```ini
[Proxy Group]
Tailscale = select, DIRECT, img-url=https://raw.githubusercontent.com/leekowen/leeko-/main/icons/tailscale.png
```

**Surge 策略组图标**——使用 `icon-url` 参数：

```ini
[Proxy Group]
Tailscale = select, DIRECT, icon-url=https://raw.githubusercontent.com/leekowen/leeko-/main/icons/tailscale.png
```

**Loon 远程规则**——在 `[Remote Rule]` 中引用，或到规则集页面一键导入：

```ini
[Remote Rule]
https://raw.githubusercontent.com/leekowen/leeko-/main/rules/loon/muse.list, policy=Muse, tag=Muse, enabled=true
```

## 📁 目录结构

```text
icons/          圆角图标 PNG
plugins/        loon/ 插件 · surge/ 模块 · js/ 共用脚本 · index.html 插件站
rules/          loon/ 规则集 · index.html 规则页
config/         loon/ iOS 公共配置
Other/              图标集订阅 JSON（leeko-icons.json）
scripts/            仓库一致性校验脚本（verify_repo.py，只读）
```

## ➕ 新增图标

1. 准备圆角正方形 PNG（四角透明），建议统一 **256 × 256**。图标只用圆角版，不再区分原图与预览两份。
2. 文件放入 `icons/`，文件名用小写英文加连字符，如 `tailscale.png`。
3. 确定分类：`games`（游戏）、`ai`（AI与创作）、`tools`（网络与工具）、`media`（媒体），预留 `auto`（汽车）。一个图标只归一个分类。
4. 在 `Other/leeko-icons.json` 条目中加 `category` 字段（填 slug），在 `plugins/index.html` 图标 Tab 数据里加一条（名称、文件名、分类）。
5. 运行校验，全部通过再提交：

```bash
python3 scripts/verify_repo.py
```

## ⚠️ 说明

- jsDelivr 等 CDN 存在缓存；更新图标后如未及时生效，可更换文件名或使用版本化路径。
- 本仓库为公开仓库，请勿提交订阅链接、令牌、账号或其他敏感信息。
- 图标版权归各自品牌方所有，仅供个人配置引用。
