/**
 * 小黑盒签到（LEEKO版）— Loon / Surge 通用脚本，单文件双模式
 *
 * 引用来源（感谢原作者分享）：
 * - 原版：6otho/Loon_tool 的 Plugin/xiaoheihe.plugin 与 Js/heybox.js
 *   https://github.com/6otho/Loon_tool
 * - Surge 转换参考：zhiaon/Modules 与
 *   https://son.zhiaon.top/m/xiaoheihe-checkin.sgmodule
 * LEEKO 版基于上述开源脚本修复重写，凭据仅保存在本机
 * $persistentStore，只发送给 api.xiaoheihe.cn，通知不含 Cookie。
 *
 * 相对原版的修复：
 * 1. 抓包只匹配 account/home_v2 精确路径，绝不匹配 task/sign_list
 *    （原版 task/sign 误匹配会覆盖已保存 URL，cron 请求 sign_list
 *    并假报签到成功）。
 * 2. cron 签到后必须再请求 task/list_v2/ 核对「签到」任务
 *    state=finish 才报成功；未核对到完成只报结果不确定。
 * 3. 抓包时保存原始 User-Agent 并在签到时复用，不用假 UA。
 * 4. 抓包通知只在首次保存或 Cookie 变化时弹；异常信息脱敏。
 *
 * 说明：打开小黑盒 App 本身会自动签到，本插件只补没打开 App 的
 * 日子。复用的签名参数可能过期，失效时打开 App 即可刷新凭据。
 */

const COOKIE_KEY = "leeko_heybox_cookie";
const URL_KEY = "leeko_heybox_home_url";
const UA_KEY = "leeko_heybox_user_agent";
const HOME_RE = /^https:\/\/api\.xiaoheihe\.cn\/account\/home_v2\/?(\?|$)/;

function notify(title, subtitle, body) {
  try {
    if (typeof $notification !== "undefined") {
      $notification.post(String(title), String(subtitle), String(body));
    }
  } catch (e) {}
}

function readVal(key) {
  try {
    if (typeof $persistentStore !== "undefined") return $persistentStore.read(key);
  } catch (e) {}
  return null;
}

function writeVal(val, key) {
  try {
    if (typeof $persistentStore !== "undefined") {
      return $persistentStore.write(String(val), key);
    }
  } catch (e) {}
  return false;
}

// 脱敏：去掉长串疑似令牌/签名，只保留可读的短信息
function sanitize(text) {
  let s = String(text == null ? "" : text);
  s = s.replace(/[A-Za-z0-9_\-+/=]{24,}/g, "***");
  s = s.replace(/https?:\/\/\S+/g, "***");
  return s.slice(0, 80);
}

function header(headers, name) {
  if (!headers) return "";
  return headers[name] || headers[name.toLowerCase()] || "";
}

// ---- 抓包模式：只认 account/home_v2 精确路径 ----
function capture() {
  try {
    const url = $request && $request.url ? String($request.url) : "";
    if (HOME_RE.test(url)) {
      const cookie = header($request.headers, "Cookie");
      const ua = header($request.headers, "User-Agent");
      if (cookie) {
        const old = readVal(COOKIE_KEY);
        writeVal(cookie, COOKIE_KEY);
        writeVal(url, URL_KEY);
        if (ua) writeVal(ua, UA_KEY);
        if (!old || old !== cookie) {
          notify("小黑盒签到", "凭据获取成功", "已保存最新 Cookie（仅存本机）");
        }
      }
    }
  } catch (e) {}
  $done({});
}

// 把 home_v2 的已保存 URL 换成目标接口路径，保留原查询参数
function deriveUrl(savedUrl, path) {
  if (savedUrl && HOME_RE.test(savedUrl)) {
    return savedUrl.replace(/\/account\/home_v2\/?/, path);
  }
  return "https://api.xiaoheihe.cn" + path;
}

function getJson(url, cookie, ua, callback) {
  const headers = { Cookie: cookie, Referer: "http://api.maxjia.com/" };
  if (ua) headers["User-Agent"] = ua;
  try {
    $httpClient.get({ url: url, headers: headers }, (error, response, data) => {
      if (error) return callback(new Error("network"), null);
      try {
        callback(null, JSON.parse(data));
      } catch (e) {
        callback(new Error("parse"), null);
      }
    });
  } catch (e) {
    callback(new Error("network"), null);
  }
}

// 在 task/list_v2/ 结果里找「签到」任务，返回 {state, streak} 或 null
function findSignTask(listRes) {
  try {
    const groups = listRes.result.task_list || [];
    for (const group of groups) {
      for (const task of group.tasks || []) {
        if (task.type === "sign" || task.title === "签到") {
          return { state: task.state, streak: task.sign_in_streak };
        }
      }
    }
  } catch (e) {}
  return null;
}

// ---- cron 模式：签到后核对任务列表才报成功 ----
function checkIn() {
  const cookie = readVal(COOKIE_KEY);
  const savedUrl = readVal(URL_KEY);
  const ua = readVal(UA_KEY);
  if (!cookie) {
    notify("小黑盒签到", "签到失败", "未找到 Cookie，请先打开小黑盒 App 触发抓包");
    return $done({});
  }

  const signUrl = deriveUrl(savedUrl, "/task/sign/");
  const listUrl = deriveUrl(savedUrl, "/task/list_v2/");

  getJson(signUrl, cookie, ua, (signErr, signRes) => {
    const signMsg = signRes ? sanitize(signRes.msg || "") : "";
    const alreadySigned = /已签到|已经签到/.test(signMsg);
    const signOk = !signErr && signRes && signRes.status === "ok";
    const streak =
      signRes && signRes.result ? signRes.result.sign_in_streak : null;

    // 无论 sign 返回什么，都以任务列表核对结果为准
    getJson(listUrl, cookie, ua, (listErr, listRes) => {
      const task = listErr ? null : findSignTask(listRes);
      if (task && task.state === "finish") {
        const days = task.streak || streak;
        if (alreadySigned || !signOk) {
          notify(
            "小黑盒签到",
            "今日已签到",
            days ? "已连续签到 " + days + " 天" : "签到任务已完成"
          );
        } else {
          notify(
            "小黑盒签到",
            "签到成功",
            days ? "已连续签到 " + days + " 天" : "签到任务已完成"
          );
        }
      } else if (alreadySigned && listErr) {
        notify("小黑盒签到", "今日已签到", signMsg || "服务器返回已签到");
      } else {
        notify(
          "小黑盒签到",
          "签到结果不确定",
          "未能核对到签到任务完成，请打开小黑盒 App 确认" +
            (signMsg ? "（" + signMsg + "）" : "")
        );
      }
      $done({});
    });
  });
}

if (typeof $request !== "undefined") {
  capture();
} else {
  checkIn();
}
