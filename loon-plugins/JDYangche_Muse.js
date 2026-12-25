// 京东养车去广告（LEEKO版）Surge 脚本
// 移除首页悬浮广告字段 popupWindowInfo，其余响应原样返回。
let body = $response.body;
try {
  const obj = JSON.parse(body);
  if (obj && obj.data && obj.data.popupWindowInfo) {
    delete obj.data.popupWindowInfo;
    body = JSON.stringify(obj);
  }
} catch (e) {}
$done({ body });
