# iOS 公共配置

`loon/LEEKO-iOS.lcf`：脱敏公共模板，不含节点订阅、账号与个人信息。

导入：Loon → 配置 → 从 URL 导入

```https://raw.githubusercontent.com/leekowen/leeko-/main/config/loon/LEEKO-iOS.lcf```


导入后：
① 添加自己的机场订阅，把地区 AUTO 组的 DIRECT 占位换成订阅节点；
② 生成并信任本机 CA 证书。

内容：blackmatrix7 开源规则集分流（AI/流媒体/社交等）+ 通用插件（HTTPDNS 拦截、BoxJs、Script-Hub、Sub-Store，均为官方源）。单 App 去广告/签到插件不在内，按需从 `plugins/` 添加。

引用来源与感谢：
[blackmatrix7/ios_rule_script](https://github.com/blackmatrix7/ios_rule_script)（GPL-2.0，全部远程规则集）；
[杏九仓库](https://xingjiu29.github.io/XinG9/)（插件开关设计参考）；fmz200、chavyleung、Script-Hub-Org、sub-store-org（通用插件）。
fzm200 https://github.com/fmz200/wool_scripts/tree/main/Loon/plugin(远程分流规则);
