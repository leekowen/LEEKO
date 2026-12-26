# LEEKO · Loon / Surge 图标库、规则集与插件

个人维护的 Loon / Surge 图标库、Loon 分流规则集和 Loon / Surge 插件（插件均分两版，能做的都做双版）。所有图标与规则均可通过公开直链远程引用，更新后自动生效，无需手动下载。

## 🌐 在线页面

| 页面 | 地址 | 用途 |
| --- | --- | --- |
| App 图标库 | <https://leekowen.github.io/LEEKO/icons/app/> | 浏览、搜索图标，一键复制直链 |
| Loon 规则集 | <https://leekowen.github.io/LEEKO/loon-rules/> | 一键导入 Loon，或复制规则链接 |
| Loon / Surge 插件 | <https://leekowen.github.io/LEEKO/loon-plugins/> | 一键导入 Loon，或复制 Surge 模块链接 |

> 页面更新后如仍显示旧版，多为浏览器 / GitHub Pages 缓存，强制刷新（Cmd/Ctrl + Shift + R）或稍等几分钟即可。

## 🎨 图标一览

| 图标 | 名称 | 分类 | 文件 |
| :---: | --- | --- | --- |
| <img src="icons/app/mobile-legends-bang-bang.png" width="44"> | 决胜巅峰 | 游戏 | `mobile-legends-bang-bang.png` |
| <img src="icons/app/honor-of-kings.png" width="44"> | Honor of Kings | 游戏 | `honor-of-kings.png` |
| <img src="icons/app/heybox.png" width="44"> | 小黑盒 | 游戏 | `heybox.png` |
| <img src="icons/app/stitch.png" width="44"> | Stitch | AI与创作 | `stitch.png` |
| <img src="icons/app/muse.png" width="44"> | Muse | AI与创作 | `muse.png` |
| <img src="icons/app/tailscale.png" width="44"> | Tailscale | 网络与工具 | `tailscale.png` |
| <img src="icons/app/chuixueyun.png" width="44"> | 吹雪云 | 网络与工具 | `chuixueyun.png` |
| <img src="icons/app/liangxinyun.png" width="44"> | 良心云 | 网络与工具 | `liangxinyun.png` |
| <img src="icons/app/narwal.png" width="44"> | 云鲸智能 | 网络与工具 | `narwal.png` |
| <img src="icons/app/soda-music.png" width="44"> | 汽水音乐 | 媒体 | `soda-music.png` |
| <img src="icons/app/netflix.png" width="44"> | Netflix | 媒体 | `netflix.png` |
| <img src="icons/app/xiaoai.png" width="44"> | 小米音箱 | 媒体 | `xiaoai.png` |
| <img src="icons/app/jd-yangche.png" width="44"> | 京东养车 | 汽车 | `jd-yangche.png` |
| <img src="icons/app/xinchuxing.png" width="44"> | 新出行 | 汽车 | `xinchuxing.png` |

分类按 `games`（游戏）、`ai`（AI与创作）、`tools`（网络与工具）、`media`（媒体）排序；`auto`（汽车）。

图标直链格式（把文件名换成需要的即可）：

```text
https://raw.githubusercontent.com/leekowen/leeko-/main/icons/app/<文件名>.png
```

也可以把整个图标集订阅进支持图标集的客户端：[`Other/leeko-icons.json`](Other/leeko-icons.json)

## 📋 规则集

| 规则 | 说明 | 文件 |
| --- | --- | --- |
| Stitch | Google Stitch 网站分流 | [`stitch.list`](loon-rules/stitch.list) |
| Chery | 奇瑞官网及其子域名分流 | [`Chery.list`](loon-rules/Chery.list) |
| Muse | Meta Muse 及其云电脑入口分流 | [`muse.list`](loon-rules/muse.list) |

规则不预设策略名称，导入后按自己的配置指定策略。详情见 [`loon-rules/README.md`](loon-rules/README.md)，或直接到[规则集页面](https://leekowen.github.io/LEEKO/loon-rules/)一键导入。

## 🔌 插件

| 插件 | 说明 | 文件 |
| --- | --- | --- |
| 汽水音乐去广告（Muse版） | 拦截字节穿山甲广告 SDK 域名，针对汽水音乐开屏/弹窗广告 | [`SodaMusic_Muse.plugin`](loon-plugins/SodaMusic_Muse.plugin) · [`SodaMusic_Muse.sgmodule`](loon-plugins/SodaMusic_Muse.sgmodule) |

| 京东养车去广告（LEEKO版） | v5 硬移除开屏与首页悬浮（dongJianFloor）广告，弹窗一并删除，底部精选可开关 | [`JDYangche_Muse.plugin`](loon-plugins/JDYangche_Muse.plugin) · [`JDYangche_Muse.sgmodule`](loon-plugins/JDYangche_Muse.sgmodule) |
| 新出行去广告（LEEKO版） | 硬移除开屏广告：自有接口请求阶段截断、响应兜底清空，含次日预取阻断 | [`Xinchuxing_Muse.plugin`](loon-plugins/Xinchuxing_Muse.plugin) · [`Xinchuxing_Muse.sgmodule`](loon-plugins/Xinchuxing_Muse.sgmodule) |
| 云鲸智能去广告（LEEKO版） | 硬移除开屏广告位与设备首页弹窗推广，首页/个人中心banner可开关 | [`Narwal_Muse.plugin`](loon-plugins/Narwal_Muse.plugin) · [`Narwal_Muse.sgmodule`](loon-plugins/Narwal_Muse.sgmodule) |
| 小米音箱去广告（LEEKO版） | 硬移除开屏广告、首页弹窗与Tab提醒，首页横幅与会员引导可开关 | [`Xiaoai_Muse.plugin`](loon-plugins/Xiaoai_Muse.plugin) · [`Xiaoai_Muse.sgmodule`](loon-plugins/Xiaoai_Muse.sgmodule) |
| 小黑盒签到（LEEKO版） | 每日自动签到并核对任务列表，签到时间可配置（默认 09:30）；引用原版 6otho/Loon_tool、Surge 转换参考 zhiaon/Modules，修复重写 | [`HeyboxCheckin_Muse.plugin`](loon-plugins/HeyboxCheckin_Muse.plugin) · [`HeyboxCheckin_Muse.sgmodule`](loon-plugins/HeyboxCheckin_Muse.sgmodule) |

详情见 [`loon-plugins/README.md`](loon-plugins/README.md)，或直接到[插件页面](https://leekowen.github.io/LEEKO/loon-plugins/)一键导入。

## ⚙️ 公共配置

[`loon-config/LEEKO.lcf`](loon-config/LEEKO.lcf)：不含节点订阅与个人信息的公共 Loon 配置模板，规则引用 blackmatrix7 开源规则集，插件只引用本仓库自有插件。导入方法、分组说明与引用来源见 [`loon-config/README.md`](loon-config/README.md)。

## 🛠 使用方法

**Loon 策略组图标**——在策略组配置末尾加 `img-url`：

```ini
[Proxy Group]
Tailscale = select, DIRECT, img-url=https://raw.githubusercontent.com/leekowen/leeko-/main/icons/app/tailscale.png
```

**Surge 策略组图标**——使用 `icon-url` 参数：

```ini
[Proxy Group]
Tailscale = select, DIRECT, icon-url=https://raw.githubusercontent.com/leekowen/leeko-/main/icons/app/tailscale.png
```

**Loon 远程规则**——在 `[Remote Rule]` 中引用，或到规则集页面一键导入：

```ini
[Remote Rule]
https://raw.githubusercontent.com/leekowen/leeko-/main/loon-rules/muse.list, policy=Muse, tag=Muse, enabled=true
```

## 📁 目录结构

```text
icons/app/          圆角图标 PNG 与图标库页面（index.html）
loon-rules/         Loon 规则文件（.list）与规则集页面
loon-plugins/       Loon 插件（.plugin）/ Surge 模块（.sgmodule）与插件页面
Other/              图标集订阅 JSON（leeko-icons.json）
scripts/            仓库一致性校验脚本（verify_repo.py，只读）
```

## ➕ 新增图标

1. 准备圆角正方形 PNG（四角透明），建议统一 **256 × 256**。图标只用圆角版，不再区分原图与预览两份。
2. 文件放入 `icons/app/`，文件名用小写英文加连字符，如 `tailscale.png`。
3. 确定分类：`games`（游戏）、`ai`（AI与创作）、`tools`（网络与工具）、`media`（媒体），预留 `auto`（汽车）。一个图标只归一个分类。
4. 在 `Other/leeko-icons.json` 条目中加 `category` 字段（填 slug），在 `icons/app/index.html` 对应分类分组内加一张带 `data-category` 的卡片，在 README 图标表按分类排序加上中文分类。
5. 运行校验，全部通过再提交：

```bash
python3 scripts/verify_repo.py
```

## ⚠️ 说明

- jsDelivr 等 CDN 存在缓存；更新图标后如未及时生效，可更换文件名或使用版本化路径。
- 本仓库为公开仓库，请勿提交订阅链接、令牌、账号或其他敏感信息。
- 图标版权归各自品牌方所有，仅供个人配置引用。
