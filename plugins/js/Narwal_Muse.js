// 云鲸智能去广告（LEEKO版）v1
// 基于 2026-12-26 真机冷启动抓包定位（capture 980）：
//   开屏位    GET cn-app.narwaltech.com/operate/appPosition/listSplash
//             result[].resourceId=narwal_splash_screen，playTime=5（本轮 fileList 为空）
//   活动位    GET cn-app.narwaltech.com/operate/cactivity/listByResourceIds
//             device_homepage_alert=APP设备首页弹窗（产品推广图，硬移除）
//             index_banner=首页banner、user_center_banner=个人中心banner（开关，默认隐藏）
//             service_center_icon=服务中心资源位（在线客服/自助报修等功能入口，保留不动）
//   宣传活动  GET cn-app.narwaltech.com/app/user-publicize-server/activities/pull（本轮为空）
// 方法参考杏九仓库去广告思路（明确广告硬移除、可能有用模块给开关、
// 参数多形态兼容、解析失败原样放行），未复制他人代码。
(function () {
  var body = typeof $response !== 'undefined' ? $response.body : '';
  var url = (typeof $request !== 'undefined' && $request.url) || '';
  if (!body) { $done({}); return; }
  // 开关参数兼容：数组 / 对象 / 字符串（Surge 传字符串）
  var hideIndex = true, hideUserCenter = true;
  function toBool(v, dflt) {
    if (v === undefined || v === null || v === '') return dflt;
    return !(v === false || String(v).toLowerCase() === 'false' || String(v) === '0');
  }
  try {
    var a = typeof $argument !== 'undefined' ? $argument : null;
    if (Array.isArray(a)) {
      hideIndex = toBool(a[0], true);
      hideUserCenter = toBool(a[1], true);
    } else if (a && typeof a === 'object') {
      hideIndex = toBool(a.hide_index_banner, true);
      hideUserCenter = toBool(a.hide_user_center_banner, true);
    } else if (typeof a === 'string' && a) {
      var parts = a.split(',');
      hideIndex = toBool(parts[0], true);
      hideUserCenter = toBool(parts[1], true);
    }
  } catch (e) {}
  var obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.result)) { $done({}); return; }

  if (/\/operate\/appPosition\/listSplash/.test(url) ||
      /\/app\/user-publicize-server\/activities\/pull/.test(url)) {
    // 开屏位 / 宣传活动：整表清空，App 读作本次无广告
    obj.result = [];
  } else if (/\/operate\/cactivity\/listByResourceIds/.test(url)) {
    obj.result = obj.result.filter(function (item) {
      if (!item || typeof item !== 'object') return true;
      var rid = item.resourceId || '';
      if (rid === 'device_homepage_alert' || rid === 'narwal_splash_screen') return false;
      if (rid === 'index_banner') return !hideIndex;
      if (rid === 'user_center_banner') return !hideUserCenter;
      return true; // 服务中心等功能资源位保留
    });
  } else {
    $done({}); return;
  }
  $done({ body: JSON.stringify(obj) });
})();
