// 莱充充电去广告（LEEKO版）— 第一方推广素材拦截脚本
// 基于 2026-12-25 真机抓包（capture 975）定位：
//   - 第三方广告（一点灵犀 yidianlingyi.cn 广告聚合）由插件规则 DOMAIN-SUFFIX REJECT 硬移除，不进本脚本；
//   - 微信原生流量主广告（开屏插屏、首页/个人中心视频卡）走微信 mmtls 加密通道，网络层无法去除，见插件说明；
//   - 本脚本只处理第一方推广素材，开关控制：保险 banner 图（modile.laichon.com）、
//     绿泡泡短剧封面（wxaintpcos.wxqcloud.qq.com.cn 的 WxaDramaCoverImage）。
// 首页模块配置未出现在抓包中（疑似小程序缓存/微信云开发下发），挡素材后模块外壳可能仍在。
// 方法参考杏九仓库与 fmz200 的公开去广告思路（开关只给可能有用模块、容错放行），未复制他人代码。

function parseArgs() {
  var defaults = { hide_banner: true, hide_drama: true };
  try {
    var arg = typeof $argument !== "undefined" ? $argument : null;
    if (!arg) return defaults;
    if (typeof arg === "string") {
      var s = arg.trim();
      if (s.charAt(0) === "{") {
        arg = JSON.parse(s);
      } else {
        // Surge 位置参数：hide_banner,hide_drama
        var parts = s.split(",");
        return {
          hide_banner: parts.length > 0 ? toBool(parts[0], defaults.hide_banner) : defaults.hide_banner,
          hide_drama: parts.length > 1 ? toBool(parts[1], defaults.hide_drama) : defaults.hide_drama
        };
      }
    }
    if (Array.isArray(arg)) {
      // Loon argument=[{hide_banner},{hide_drama}]
      return {
        hide_banner: arg.length > 0 ? toBool(arg[0], defaults.hide_banner) : defaults.hide_banner,
        hide_drama: arg.length > 1 ? toBool(arg[1], defaults.hide_drama) : defaults.hide_drama
      };
    }
    if (typeof arg === "object") {
      return {
        hide_banner: toBool(arg.hide_banner, defaults.hide_banner),
        hide_drama: toBool(arg.hide_drama, defaults.hide_drama)
      };
    }
  } catch (e) {}
  return defaults;
}

function toBool(v, dflt) {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    var s = v.trim().toLowerCase();
    if (s === "true" || s === "1" || s === "yes" || s === "on") return true;
    if (s === "false" || s === "0" || s === "no" || s === "off") return false;
  }
  return dflt;
}

(function () {
  try {
    var url = ($request && $request.url) || "";
    var args = parseArgs();
    var isBanner = /^https?:\/\/modile\.laichon\.com\/[^?]*banner[^?]*\.(png|jpe?g|webp)/i.test(url);
    var isDramaCover = /^https?:\/\/wxaintpcos\.wxqcloud\.qq\.com\.cn\/[^?]*WxaDramaCoverImage\//i.test(url);
    if ((isBanner && args.hide_banner) || (isDramaCover && args.hide_drama)) {
      $done({ response: { status: 404, headers: { "Content-Type": "text/plain" }, body: "" } });
      return;
    }
  } catch (e) {}
  $done({});
})();
