// 京东养车去广告（LEEKO版）v5
// 基于 2026-12-25 真机抓包定位：
// 硬移除：
//   1. 开屏广告：api.m.jd.com 非 client.action 路径下发，
//      结构 data.imgPath + data.showSecond + data.jumpInfo（MAX会员开屏，showSecond=4）。
//      v4 脚本只匹配 client.action，所以一直没删到。v5 匹配整个 api.m.jd.com 并按结构识别。
//   2. 首页悬浮广告：首页 floorList 里的 dongJianFloor（京东东箭广告楼层，sortId=99，
//      单图 + 跳商品详情，右下角带关闭 × 的小图），v4 只删 popupWindowInfo，删错了对象。
//   3. 弹窗/横条广告：popupWindowInfo（任意层级递归删除，复写兜底同理）。
// 开关控制：购物车/我的底部「精选」推荐 wareInfoList（hide_jingxuan，默认隐藏）。
let args = {};
try { args = typeof $argument === 'object' ? $argument : JSON.parse($argument || '{}'); } catch (e) {}
const rawArg = typeof $argument === 'string' ? $argument : JSON.stringify(args);
const hideJingxuan = !/false/i.test(rawArg);
let body = $response.body;
try {
  const obj = JSON.parse(body);
  const clean = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(clean); return; }
    if (node.popupWindowInfo) delete node.popupWindowInfo;
    if (Array.isArray(node.floorList)) {
      node.floorList = node.floorList.filter(
        (f) => !(f && f.floorId === 'dongJianFloor')
      );
    }
    Object.keys(node).forEach((k) => clean(node[k]));
  };
  clean(obj);
  // 开屏广告：data.imgPath + showSecond + jumpInfo 三件套，清空图片与展示时长
  if (
    obj && obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data) &&
    typeof obj.data.imgPath === 'string' && obj.data.imgPath &&
    obj.data.showSecond != null && obj.data.jumpInfo
  ) {
    obj.data.imgPath = '';
    obj.data.showSecond = 0;
    obj.data.showType = 0;
    obj.data.jumpInfo.jumpUrlIos = '';
    obj.data.jumpInfo.jumpUrlAndroid = '';
    obj.data.jumpInfo.jumpUrlH5 = '';
    obj.data.jumpInfo.jumpUrlApplet = '';
  }
  // 旧版开屏 advert 数组结构兜底
  if (obj && Array.isArray(obj.data) && obj.data[0] && obj.data[0].advertId) obj.data = [];
  if (hideJingxuan && obj && Array.isArray(obj.wareInfoList)) obj.wareInfoList = [];
  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });
