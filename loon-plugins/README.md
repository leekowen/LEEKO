# Loon / Surge 插件

仓库插件均分 Loon 与 Surge 两版，能做的都做双版：Loon 用 `.plugin` 一键导入，Surge 用 `.sgmodule` 复制链接添加模块。

插件首页：https://leekowen.github.io/LEEKO/loon-plugins/

去广告方法总结见[《去广告插件教程》](去广告插件教程.md)：如何分辨广告、如何去除、失效排查清单（基于京东养车 v1–v6 实战，参考杏九仓库与 fmz200 方法）。

| 插件 | 说明 | Loon | Surge |
| --- | --- | --- | --- |
| 汽水音乐去广告（Muse版） | 拦截字节穿山甲广告 SDK 域名，针对汽水音乐开屏/弹窗广告 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FSodaMusic_Muse.plugin) | [`SodaMusic_Muse.sgmodule`](SodaMusic_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |

| 京东养车去广告（LEEKO版） | v6 纯JS硬移除开屏与首页悬浮（dongJianFloor）广告，弹窗一并删除，底部精选可开关 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FJDYangche_Muse.plugin) | [`JDYangche_Muse.sgmodule`](JDYangche_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |
| 莱充充电去广告（LEEKO版） | 微信小程序：硬移除一点灵犀广告聚合与莱充自有广告接口，保险 banner/绿泡泡短剧封面/专享福利宝箱可开关；微信原生流量主广告（开屏插屏/视频卡）网络层无法去除 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FLaichong_Muse.plugin) | [`Laichong_Muse.sgmodule`](Laichong_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |
| 小黑盒签到（LEEKO版） | 每日自动签到并核对任务列表确认成功，签到时间可配置（默认 09:30），凭据仅存本机 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FHeyboxCheckin_Muse.plugin) | [`HeyboxCheckin_Muse.sgmodule`](HeyboxCheckin_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |

## 使用说明

- 插件通过远程链接导入，仓库更新后在 Loon / Surge 里更新插件/模块即可生效，无需重新导入。
- 汽水音乐去广告（Muse版）为域名拦截版：拦截 `pangolin-sdk-toutiao.com`、`pangle.io`、`ad.toutiao.com`。建议配合 HTTPDNS 拦截器与广告平台拦截器使用；与可莉通用插件重复拦截无冲突。安装后建议卸载重装一次汽水音乐，清除开屏广告缓存。
- 若开屏广告走字节 TNC 加密通道，域名拦截可能无效，需等待上游去广告插件恢复对应规则。
- 小黑盒签到（LEEKO版）：安装后打开一次小黑盒 App 触发抓包（看到「凭据获取成功」通知即可，之后只在 Cookie 变化时再弹），之后每天按设定时间自动签到（默认 09:30；Loon 在插件设置「签到时间」、Surge 在模块参数 `cron_time` 里改，五段 cron 格式「分 时 日 月 周」，如 `30 9 * * *` 表示每天 09:30），签后核对任务列表、确认「签到」任务完成才报成功。打开 App 本身会自动签到，本插件只补没打开 App 的日子；复用的签名参数可能过期，失效时打开 App 刷新凭据。自动签到有被平台风控的可能（H 币不入账等），介意者勿装。只装一端（手机），不要与 Mac 同时跑。
  - 引用来源：原版 [6otho/Loon_tool](https://github.com/6otho/Loon_tool) 的 `Plugin/xiaoheihe.plugin` 与 `Js/heybox.js`；Surge 转换参考 zhiaon/Modules 与 <https://son.zhiaon.top/m/xiaoheihe-checkin.sgmodule>。LEEKO 版基于上述开源脚本修复重写（抓包只匹配 `account/home_v2`、签后核对任务列表、复用真实 UA、通知去重脱敏、Surge 策略默认 DIRECT），感谢原作者分享。Cookie 与签名参数仅保存在本机，只发送给 `api.xiaoheihe.cn`。
- 莱充充电去广告（LEEKO版）：2026-12-25 真机抓包定位。第三方广告走一点灵犀广告聚合（`api.yidianlingyi.cn` 广告查询/曝光、`image.yidianlingyi.cn` 广告图），整域 REJECT 硬移除（其它小程序若也用该平台，广告一并被挡，不影响充电功能）；莱充自有广告接口 `getWebAdvList`/`exposureAdvStatistics` 请求阶段截断（旧域名 mobile/shop 参考 fmz200 公开规则，现行 saas 一并覆盖）。保险 banner、绿泡泡短剧与左侧专享福利宝箱是第一方推广（宝箱素材未出现在抓包中、疑似包内图/缓存，插件删私域运营配置中的宝箱字段并挡宝箱素材图，包内硬编码则网络层无法去除），做开关默认隐藏（挡素材，首页模块配置未在抓包中出现、疑似小程序缓存下发，模块外壳可能仍在）。开屏插屏、首页顶部与个人中心视频广告卡是微信原生流量主广告组件，数据走微信 mmtls 加密通道、无独立广告域名，网络层无法去除，只能等微信侧频控或在小程序内关闭个性化广告推荐。图标为用户截图裁切的莱充吉祥物（无官方 App 素材）。
- 插件文件为公开内容，请勿在其中提交令牌、订阅链接、个人账号或其他敏感信息。

插件页面设计参考[杏九仓库](https://xingjiu29.github.io/XinG9/)，感谢分享。
