// 京东养车去广告（LEEKO版）v6 —— 纯 JS 处理，不靠复写兜底
// 2026-12-28 注释复盘（逻辑未改）：jq 优先评估后仍保留 JS——宽匹配
//   api.m.jd.com/ 上加 Loon 响应复写（response-body-json-jq/del）会顶掉
//   http-response 脚本，且递归删键/楼层启发式/开屏结构/JSONP/精选开关
//   jq 无法等价表达；素材在 360buyimg.com 与商品图混域名，无确切素材
//   URL 抓包证据不加 reject-img（待抓包）。失效史 v1→v6 见插件文件注释：
//   v1 jq 非 Loon 语法、v2 删错对象（popupWindowInfo 非悬浮本体）、
//   v3 开关默认参数未传入、v4 漏删、v5 后显示的是 App 缓存，
//   v6 真机验证去掉。借鉴：杏九、Thelongdarkorg/墨鱼方法（未复制代码）。
//   回滚：停用插件即回滚，本文件与 v6 逻辑一致。
// 基于 2026-12-25 真机抓包定位（capture 969）：
//   首页悬浮 = data.floorList 的 dongJianFloor；弹窗 = popupWindowInfo。
//   开屏 MAX会员在抓包的 api.m.jd.com 响应里未出现 imgPath，疑为 App 本地缓存下发，
//   v6 按京东系常见开屏结构（images/showTimesDaily、imgPath+showSecond）一并清空。
// 方法参考（只借思路，未复制代码）：
//   fmz200/wool_scripts 京东脚本：按 functionId 精确处理、floors 按 mId 过滤、
//     开屏 images=[]、首页 floorList 按 type 过滤、floatLayer/commonPopup 删除。
//   杏九仓库去广告方法：先保证流量进 MITM（QUIC 回落、Accept-Encoding 改 gzip），
//     明确广告硬移除、可能有用模块才给开关，参数多形态兼容、异常原样放行。
// 开关：购物车/我的底部「精选」wareInfoList（hide_jingxuan，默认隐藏）。
(function () {
  var body = typeof $response !== 'undefined' ? $response.body : '';
  if (!body) { $done({}); return; }
  // 参数兼容：数组 / 对象 / 字符串
  var hideJingxuan = true;
  try {
    var a = typeof $argument !== 'undefined' ? $argument : null;
    if (Array.isArray(a)) hideJingxuan = a[0] !== false && String(a[0]).toLowerCase() !== 'false';
    else if (a && typeof a === 'object') hideJingxuan = a.hide_jingxuan !== false && String(a.hide_jingxuan).toLowerCase() !== 'false';
    else if (typeof a === 'string' && a) hideJingxuan = !/false/i.test(a);
  } catch (e) {}
  // JSONP 包裹兼容
  var prefix = '', suffix = '', text = body;
  var m = text.match(/^\s*([\w$.]+)\(([\s\S]*)\)\s*;?\s*$/);
  if (m && m[2].trim().charAt(0) === '{') { prefix = m[1] + '('; suffix = ')'; text = m[2]; }
  var obj;
  try { obj = JSON.parse(text); } catch (e) { $done({}); return; }
  var AD_FLOORS = {
    dongJianFloor: 1, float: 1, bottomXview: 1, photoCeiling: 1,
    tabBarAtmosphere: 1, searchIcon: 1, topRotate: 1, ruleFloat: 1,
    bannerFloor: 1, bpDynamicFloor: 1, plusFloor: 1, bigSaleFloor: 1,
    newBigSaleFloor: 1, noticeFloor: 1, recommendfloor: 1
  };
  var DEL_KEYS = ['popupWindowInfo', 'commonPopup', 'commonPopup_dynamic', 'floatLayer', 'iconInfo', 'roofTop'];
  function isAdFloor(f) {
    if (!f || typeof f !== 'object') return false;
    if (f.isAd === true || f.isAd === 1 || f.isAd === '1') return true;
    return !!(AD_FLOORS[f.floorId] || AD_FLOORS[f.mId] || AD_FLOORS[f.type]);
  }
  function clean(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(clean); return; }
    DEL_KEYS.forEach(function (k) { if (k in node) delete node[k]; });
    if (Array.isArray(node.commonWindows)) node.commonWindows = [];
    if (Array.isArray(node.commonTips)) node.commonTips = [];
    ['floorList', 'floors', 'webViewFloorList'].forEach(function (k) {
      if (Array.isArray(node[k])) node[k] = node[k].filter(function (f) { return !isAdFloor(f); });
    });
    // 开屏结构（任意层级）
    if (typeof node.imgPath === 'string' && node.imgPath && node.showSecond != null) {
      node.imgPath = ''; node.showSecond = 0; if ('showType' in node) node.showType = 0;
      if (node.jumpInfo && typeof node.jumpInfo === 'object') {
        Object.keys(node.jumpInfo).forEach(function (k) {
          if (/^jumpUrl/i.test(k)) node.jumpInfo[k] = '';
        });
      }
    }
    if (Array.isArray(node.images) && node.showTimesDaily != null) {
      node.images = []; node.showTimesDaily = 0;
    }
    if (Array.isArray(node.data) && node.data[0] && node.data[0].advertId) node.data = [];
    if (hideJingxuan && Array.isArray(node.wareInfoList)) node.wareInfoList = [];
    Object.keys(node).forEach(function (k) { clean(node[k]); });
  }
  try {
    clean(obj);
    $done({ body: prefix + JSON.stringify(obj) + suffix });
  } catch (e) { $done({}); }
})();
