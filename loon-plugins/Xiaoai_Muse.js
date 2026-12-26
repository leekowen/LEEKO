// 小米音箱去广告（LEEKO版）v1
// 基于 2026-12-26 真机冷启动抓包定位（capture 982）：
//   开屏广告  GET marketing-aibox.v.mitvos.com/advertise/v2/splash
//             （本轮已被手机现有去广告合集的复写拒绝、素材未下发，
//               用户平时看到的开屏应为 App 本地缓存图；本插件自带截断，
//               不再依赖合集，清缓存后不再下发）
//   首页弹窗  GET marketing-aibox.v.mitvos.com/popup/home/v2（同上已被合集拒绝）
//   Tab提醒   GET marketing-aibox.v.mitvos.com/advertise/tab/alert（同上）
//   首页横幅  GET marketing-aibox.v.mitvos.com/advertise/banner
//             data.banners[] 为真实投放横幅（开关，默认隐藏）
//   会员引导  GET marketing-aibox.v.mitvos.com/payGuide/*
//             musicDetailPopup/halfScreen*/memberGuideBar 为弹窗/半屏/引导条
//             （开关，默认隐藏）；tabPage/userCenter 是用户主动进入的会员页，不动
//   首页提醒  GET hd.mina.xiaoaisound.com/frontpage/alert（本轮为空，硬清空）
//   广告SDK   sdk.1rtb.net/sdk/config/v2a（复写截断）
// 方法参考杏九仓库去广告思路（明确广告硬移除、可能有用模块给开关、
// 参数多形态兼容、解析失败原样放行），未复制他人代码；
// 网上未找到小米音箱专属开源去广告插件，本插件为抓包自制。
(function () {
  var body = typeof $response !== 'undefined' ? $response.body : '';
  var url = (typeof $request !== 'undefined' && $request.url) || '';
  if (!body) { $done({}); return; }
  // 开关参数兼容：数组 / 对象 / 字符串（Surge 传字符串）
  var hideBanner = true, hidePayGuide = true;
  function toBool(v, dflt) {
    if (v === undefined || v === null || v === '') return dflt;
    return !(v === false || String(v).toLowerCase() === 'false' || String(v) === '0');
  }
  try {
    var a = typeof $argument !== 'undefined' ? $argument : null;
    if (Array.isArray(a)) {
      hideBanner = toBool(a[0], true);
      hidePayGuide = toBool(a[1], true);
    } else if (a && typeof a === 'object') {
      hideBanner = toBool(a.hide_banner, true);
      hidePayGuide = toBool(a.hide_pay_guide, true);
    } else if (typeof a === 'string' && a) {
      var parts = a.split(',');
      hideBanner = toBool(parts[0], true);
      hidePayGuide = toBool(parts[1], true);
    }
  } catch (e) {}
  var obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }
  if (!obj || typeof obj !== 'object') { $done({}); return; }

  function clearData() {
    if (Array.isArray(obj.data)) obj.data = [];
    else if (obj.data && typeof obj.data === 'object') obj.data = {};
    else if ('data' in obj) obj.data = null;
  }

  if (/\/advertise\/banner/.test(url)) {
    if (!hideBanner) { $done({}); return; }
    if (obj.data && Array.isArray(obj.data.banners)) obj.data.banners = [];
    else clearData();
  } else if (/\/payGuide\/(musicDetailPopup|halfScreen|memberGuideBar)/.test(url)) {
    if (!hidePayGuide) { $done({}); return; }
    clearData();
  } else if (/\/frontpage\/alert/.test(url)) {
    clearData();
  } else {
    $done({}); return;
  }
  $done({ body: JSON.stringify(obj) });
})();
