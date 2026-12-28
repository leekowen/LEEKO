// 新出行去广告（LEEKO版）— 开屏广告硬移除
// 基于 2026-12-26 真机冷启动抓包（capture 979）定位：
//   开屏由新出行自有接口 GET apicdn.xchuxing.com/v1/home/advertisement 下发，
//   响应 data 含 cover（全屏图，s3.xchuxing.com）+ duration=5（展示秒数）
//   + send_at/close_at（生效时段），nextData 预取次日开屏图——开屏三件套齐全。
//   本轮当前开屏图未重新下载（App 用本地缓存），次日预取图有实际下载请求，
//   说明截断该接口可同时阻断当日展示与次日预取；已缓存的图需删 App 重装清除。
// 手段：纯广告接口请求阶段 mock 空成功（data:null，与该 App 其它接口的空数据形态一致），
//   App 读作「本次无开屏」；另设响应阶段兜底，万一请求未截住也把 data 清空。
// 方法参考杏九仓库与 fmz200 的公开去广告思路（纯广告接口截请求、容错放行），未复制他人代码。

var EMPTY = JSON.stringify({ message: "ok", status: 200, data: null });

function isSplashUrl(url) {
  return /^https:\/\/apicdn\.xchuxing\.com\/v1\/home\/advertisement(\?|$)/.test(url || "");
}

try {
  var url = (typeof $request !== "undefined" && $request && $request.url) || "";
  if (!isSplashUrl(url)) {
    $done({});
  } else if (typeof $response !== "undefined" && $response) {
    // 响应兜底：只清广告数据，解析失败原样放行，绝不改坏正常响应
    var body = $response.body;
    if (!body) {
      $done({});
    } else {
      try {
        var obj = JSON.parse(body);
        if (obj && typeof obj === "object" && obj.data) {
          obj.data = null;
          $done({ body: JSON.stringify(obj) });
        } else {
          $done({});
        }
      } catch (e) {
        $done({});
      }
    }
  } else {
    // 请求阶段截断：返回结构合法的空成功
    $done({
      response: {
        status: 200,
        headers: { "Content-Type": "application/json; charset=UTF-8" },
        body: EMPTY
      }
    });
  }
} catch (e) {
  $done({});
}
