# Loon / Surge 插件

仓库插件均分 Loon 与 Surge 两版，能做的都做双版：Loon 用 `.plugin` 一键导入，Surge 用 `.sgmodule` 复制链接添加模块。

插件首页：https://leekowen.github.io/LEEKO/loon-plugins/

去广告方法总结见[《去广告插件教程》](去广告插件教程.md)：如何分辨广告、如何去除、失效排查清单（基于京东养车 v1–v6 实战，参考杏九仓库与 fmz200 方法）。

| 插件 | 说明 | Loon | Surge |
| --- | --- | --- | --- |
| 汽水音乐去广告（Muse版） | 拦截字节穿山甲广告 SDK 域名，针对汽水音乐开屏/弹窗广告 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FSodaMusic_Muse.plugin) | [`SodaMusic_Muse.sgmodule`](SodaMusic_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |

| 京东养车去广告（LEEKO版） | v6 纯JS硬移除开屏与首页悬浮（dongJianFloor）广告，弹窗一并删除，底部精选可开关 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FJDYangche_Muse.plugin) | [`JDYangche_Muse.sgmodule`](JDYangche_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |
| 新出行去广告（LEEKO版） | 硬移除开屏广告：自有接口 `apicdn.xchuxing.com/v1/home/advertisement` 请求阶段 mock 空成功截断、响应兜底清空 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FXinchuxing_Muse.plugin) | [`Xinchuxing_Muse.sgmodule`](Xinchuxing_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |
| 云鲸智能去广告（LEEKO版） | 硬移除开屏广告位与设备首页弹窗推广，首页/个人中心banner可开关（默认隐藏） | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FNarwal_Muse.plugin) | [`Narwal_Muse.sgmodule`](Narwal_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |
| 小米音箱去广告（LEEKO版） | 硬移除开屏广告、首页弹窗与Tab提醒，首页横幅与会员引导可开关（默认隐藏） | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FXiaoai_Muse.plugin) | [`Xiaoai_Muse.sgmodule`](Xiaoai_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |
| 小黑盒签到（LEEKO版） | 每日自动签到并核对任务列表确认成功，签到时间可配置（默认 09:30），凭据仅存本机 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FHeyboxCheckin_Muse.plugin) | [`HeyboxCheckin_Muse.sgmodule`](HeyboxCheckin_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |

## 使用说明

- 插件通过远程链接导入，仓库更新后在 Loon / Surge 里更新插件/模块即可生效，无需重新导入。
- 汽水音乐去广告（Muse版）为域名拦截版：拦截 `pangolin-sdk-toutiao.com`、`pangle.io`、`ad.toutiao.com`。建议配合 HTTPDNS 拦截器与广告平台拦截器使用；与可莉通用插件重复拦截无冲突。安装后建议卸载重装一次汽水音乐，清除开屏广告缓存。
- 若开屏广告走字节 TNC 加密通道，域名拦截可能无效，需等待上游去广告插件恢复对应规则。
- 新出行去广告（LEEKO版）：2026-12-26 真机冷启动抓包定位，开屏由自有接口 `apicdn.xchuxing.com/v1/home/advertisement` 下发（cover 全屏图+duration 展示秒数+生效时段，nextData 预取次日开屏图），纯广告接口请求阶段 mock 空成功（data:null）截断、响应阶段兜底清空，方法参考杏九仓库与 fmz200 公开思路。需开启 MitM 与脚本；已缓存的开屏图脚本改不了，装后仍显示需删 App 重装清缓存再验。
- 云鲸智能去广告（LEEKO版）：2026-12-26 真机冷启动抓包定位，开屏位 `operate/appPosition/listSplash`、活动位 `operate/cactivity/listByResourceIds`（device_homepage_alert 首页弹窗硬移除，index_banner/user_center_banner 开关默认隐藏，service_center_icon 服务中心功能入口保留），方法参考杏九仓库思路。需开启 MitM 与脚本；素材可能已被 App 缓存，装后仍显示需删 App 重装清缓存再验。
- 小米音箱去广告（LEEKO版）：2026-12-26 真机冷启动抓包定位，开屏 `advertise/v2/splash`、首页弹窗 `popup/home/v2`、Tab提醒 `advertise/tab/alert` 由 marketing-aibox.v.mitvos.com 下发并硬移除（抓包时已被现有合集复写拒绝、素材未下发，用户平时所见开屏应为本地缓存），首页横幅 `advertise/banner` 与会员引导 `payGuide/*` 弹窗/半屏/引导条开关默认隐藏，广告SDK sdk.1rtb.net 一并截断，方法参考杏九仓库思路。需开启 MitM 与脚本；装后删 App 重装清缓存、关抓包冷启动验证。
- 小黑盒签到（LEEKO版）：安装后打开一次小黑盒 App 触发抓包（看到「凭据获取成功」通知即可，之后只在 Cookie 变化时再弹），之后每天按设定时间自动签到（默认 09:30；Loon 在插件设置「签到时间」、Surge 在模块参数 `cron_time` 里改，五段 cron 格式「分 时 日 月 周」，如 `30 9 * * *` 表示每天 09:30），签后核对任务列表、确认「签到」任务完成才报成功。打开 App 本身会自动签到，本插件只补没打开 App 的日子；复用的签名参数可能过期，失效时打开 App 刷新凭据。自动签到有被平台风控的可能（H 币不入账等），介意者勿装。只装一端（手机），不要与 Mac 同时跑。
  - 引用来源：原版 [6otho/Loon_tool](https://github.com/6otho/Loon_tool) 的 `Plugin/xiaoheihe.plugin` 与 `Js/heybox.js`；Surge 转换参考 zhiaon/Modules 与 <https://son.zhiaon.top/m/xiaoheihe-checkin.sgmodule>。LEEKO 版基于上述开源脚本修复重写（抓包只匹配 `account/home_v2`、签后核对任务列表、复用真实 UA、通知去重脱敏、Surge 策略默认 DIRECT），感谢原作者分享。Cookie 与签名参数仅保存在本机，只发送给 `api.xiaoheihe.cn`。
- 插件文件为公开内容，请勿在其中提交令牌、订阅链接、个人账号或其他敏感信息。

插件页面设计参考[杏九仓库](https://xingjiu29.github.io/XinG9/)，感谢分享。
