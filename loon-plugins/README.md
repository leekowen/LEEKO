# Loon / Surge 插件

仓库插件均分 Loon 与 Surge 两版，能做的都做双版：Loon 用 `.plugin` 一键导入，Surge 用 `.sgmodule` 复制链接添加模块。

插件首页：https://leekowen.github.io/LEEKO/loon-plugins/

| 插件 | 说明 | Loon | Surge |
| --- | --- | --- | --- |
| 汽水音乐去广告（Muse版） | 拦截字节穿山甲广告 SDK 域名，针对汽水音乐开屏/弹窗广告 | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FSodaMusic_Muse.plugin) | [`SodaMusic_Muse.sgmodule`](SodaMusic_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |

| 京东养车去广告（LEEKO版） | 移除首页悬浮广告（popupWindowInfo） | [一键导入](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fleekowen%2Fleeko-%2Fmain%2Floon-plugins%2FJDYangche_Muse.plugin) | [`JDYangche_Muse.sgmodule`](JDYangche_Muse.sgmodule)，在[插件首页](https://leekowen.github.io/LEEKO/loon-plugins/)切到 Surge 点“复制” |

## 使用说明

- 插件通过远程链接导入，仓库更新后在 Loon / Surge 里更新插件/模块即可生效，无需重新导入。
- 汽水音乐去广告（Muse版）为域名拦截版：拦截 `pangolin-sdk-toutiao.com`、`pangle.io`、`ad.toutiao.com`。建议配合 HTTPDNS 拦截器与广告平台拦截器使用；与可莉通用插件重复拦截无冲突。安装后建议卸载重装一次汽水音乐，清除开屏广告缓存。
- 若开屏广告走字节 TNC 加密通道，域名拦截可能无效，需等待上游去广告插件恢复对应规则。
- 插件文件为公开内容，请勿在其中提交令牌、订阅链接、个人账号或其他敏感信息。

插件页面设计参考[杏九仓库](https://xingjiu29.github.io/XinG9/)，感谢分享。
