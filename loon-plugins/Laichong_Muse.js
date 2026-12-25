// 莱充充电去广告（LEEKO版）— 第一方推广素材拦截脚本
// 基于 2026-12-25 真机抓包（capture 975）定位：
//   - 第三方广告（一点灵犀 yidianlingyi.cn 广告聚合）由插件规则 DOMAIN-SUFFIX REJECT 硬移除，不进本脚本；
//   - 微信原生流量主广告（开屏插屏、首页/个人中心视频卡）走微信 mmtls 加密通道，网络层无法去除，见插件说明；
//   - 本脚本处理第一方推广，开关控制：保险 banner 图（modile.laichon.com）、
//     绿泡泡短剧封面（wxaintpcos.wxqcloud.qq.com.cn 的 WxaDramaCoverImage）、
//     左侧「专享福利」宝箱悬浮。宝箱素材未出现在 975/976 两轮抓包中（疑似小程序包内图/缓存），
//     下发配置疑似进入时请求的 saas 私域运营接口（operations/private_domain/get_province_config，
//     22:19 进入时出现、本轮未再请求），故对私域配置响应递归删宝箱相关字段，
//     并拦截 oss/modile 上路径含宝箱特征的素材图；若宝箱为包内硬编码，网络层无法去除。
// 首页模块配置未出现在抓包中（疑似小程序缓存/微信云开发下发），挡素材后模块外壳可能仍在。
// 方法参考杏九仓库与 fmz200 的公开去广告思路（开关只给可能有用模块、容错放行），未复制他人代码。

function parseArgs() {
  var defaults = { hide_banner: true, hide_drama: true, hide_treasure: true };
  try {
    var arg = typeof $argument !== "undefined" ? $argument : null;
    if (!arg) return defaults;
    if (typeof arg === "string") {
      var s = arg.trim();
      if (s.charAt(0) === "{") {
        arg = JSON.parse(s);
      } else {
        // Surge 位置参数：hide_banner,hide_drama,hide_treasure
        var parts = s.split(",");
        return {
          hide_banner: parts.length > 0 ? toBool(parts[0], defaults.hide_banner) : defaults.hide_banner,
          hide_drama: parts.length > 1 ? toBool(parts[1], defaults.hide_drama) : defaults.hide_drama,
          hide_treasure: parts.length > 2 ? toBool(parts[2], defaults.hide_treasure) : defaults.hide_treasure
        };
      }
    }
    if (Array.isArray(arg)) {
      // Loon argument=[{hide_banner},{hide_drama},{hide_treasure}]
      return {
        hide_banner: arg.length > 0 ? toBool(arg[0], defaults.hide_banner) : defaults.hide_banner,
        hide_drama: arg.length > 1 ? toBool(arg[1], defaults.hide_drama) : defaults.hide_drama,
        hide_treasure: arg.length > 2 ? toBool(arg[2], defaults.hide_treasure) : defaults.hide_treasure
      };
    }
    if (typeof arg === "object") {
      return {
        hide_banner: toBool(arg.hide_banner, defaults.hide_banner),
        hide_drama: toBool(arg.hide_drama, defaults.hide_drama),
        hide_treasure: toBool(arg.hide_treasure, defaults.hide_treasure)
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

var TREASURE_KEY = /treasure|welfare_?box|float_?(box|window|icon)|suspend|宝箱|专享福利/i;
var TREASURE_TEXT = /专享福利|treasure|welfare_?box/i;

function stripTreasure(node) {
  if (Array.isArray(node)) {
    return node
      .filter(function (item) {
        try { return !TREASURE_TEXT.test(JSON.stringify(item)); } catch (e) { return true; }
      })
      .map(stripTreasure);
  }
  if (node && typeof node === "object") {
    Object.keys(node).forEach(function (k) {
      if (TREASURE_KEY.test(k)) { delete node[k]; return; }
      node[k] = stripTreasure(node[k]);
    });
  }
  return node;
}

(function () {
  try {
    var url = ($request && $request.url) || "";
    var args = parseArgs();
    // http-response：私域运营配置，删宝箱悬浮相关字段
    if (typeof $response !== "undefined" && $response && typeof $response.body === "string") {
      if (args.hide_treasure && /\/api\/app\/operations\//i.test(url)) {
        var data = JSON.parse($response.body);
        $done({ body: JSON.stringify(stripTreasure(data)) });
        return;
      }
      $done({});
      return;
    }
    // http-request：第一方推广素材拦截
    var isBanner = /^https?:\/\/modile\.laichon\.com\/[^?]*banner[^?]*\.(png|jpe?g|webp)/i.test(url);
    var isDramaCover = /^https?:\/\/wxaintpcos\.wxqcloud\.qq\.com\.cn\/[^?]*WxaDramaCoverImage\//i.test(url);
    var isTreasureImg = /^https?:\/\/(oss|modile)\.laichon\.com\/[^?]*(treasure|welfare|fuli|baoxiang|float)[^?]*\.(png|jpe?g|webp|gif)/i.test(url);
    if ((isBanner && args.hide_banner) || (isDramaCover && args.hide_drama) || (isTreasureImg && args.hide_treasure)) {
      $done({ response: { status: 404, headers: { "Content-Type": "text/plain" }, body: "" } });
      return;
    }
  } catch (e) {}
  $done({});
})();
