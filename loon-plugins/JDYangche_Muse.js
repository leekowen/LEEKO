// 京东养车去广告（LEEKO版）
// 硬移除：首页悬浮广告 popupWindowInfo、开屏广告 advert 数据
// 开关控制：购物车/我的底部「精选」推荐 wareInfoList
let args = {};
try { args = typeof $argument === 'object' ? $argument : JSON.parse($argument || '{}'); } catch (e) {}
const rawArg = typeof $argument === 'string' ? $argument : JSON.stringify(args);
const hideJingxuan = !/false/i.test(rawArg);
let body = $response.body;
try {
  const obj = JSON.parse(body);
  if (obj && obj.data && obj.data.popupWindowInfo) delete obj.data.popupWindowInfo;
  if (obj && Array.isArray(obj.data) && obj.data[0] && obj.data[0].advertId) obj.data = [];
  if (hideJingxuan && obj && Array.isArray(obj.wareInfoList)) obj.wareInfoList = [];
  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });
