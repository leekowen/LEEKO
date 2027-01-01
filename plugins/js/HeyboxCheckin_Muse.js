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
 * 5. cron 时按当前时间重新生成 _time/nonce/hkey（公开 Web 签名
 *    算法，字符集映射+交错+MD5+列混淆），不再原样复用抓包时
 *    的签名参数；旧版隔夜复用会被服务器以「系统时间不正确」
 *    拒绝（2027-01-01 实测）。签到接口换 sign_v3/sign，核对
 *    换 sign_v4/get_sign_state（失败回退 sign_v3 与 task/list_v2）。
 *
 * 说明：打开小黑盒 App 本身会自动签到，本插件只补没打开 App 的
 * 日子。凭据失效时打开 App 即可刷新。
 *
 * 复盘：2027-01-01 09:30 cron 报「系统时间不正确」，原因是
 * deriveUrl 保留抓包时刻的 _time/nonce/hkey 隔夜复用。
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


// ---- 纯 JS MD5（Loon/Surge 脚本环境无 crypto）----
function md5(input) {
  const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
             5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
             4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
             6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const K = [];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
  const bytes = [];
  const str = unescape(encodeURIComponent(String(input)));
  for (let i = 0; i < str.length; i++) bytes.push(str.charCodeAt(i) & 0xff);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i++) bytes.push(Math.floor(bitLen / Math.pow(2, 8 * i)) & 0xff);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const rotl = (x, c) => (x << c) | (x >>> (32 - c));
  for (let chunk = 0; chunk < bytes.length; chunk += 64) {
    const M = [];
    for (let i = 0; i < 16; i++) {
      const j = chunk + i * 4;
      M[i] = bytes[j] | (bytes[j+1] << 8) | (bytes[j+2] << 16) | (bytes[j+3] << 24);
    }
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) | 0;
      A = D; D = C; C = B;
      B = (B + rotl(F, S[i])) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  let hex = "";
  for (const word of [a0, b0, c0, d0]) {
    for (let i = 0; i < 4; i++) {
      const byte = (word >>> (8 * i)) & 0xff;
      hex += (byte < 16 ? "0" : "") + byte.toString(16);
    }
  }
  return hex;
}

// ---- hkey 签名（公开 Web 算法，已用公开样本验证）----
const HKEY_CHARSET = "AB45STUVWZEFGJ6CH01D237IXYPQRKLMN89";
function mapSlice(str, cut) {
  const table = HKEY_CHARSET.slice(0, cut);
  let out = "";
  for (let i = 0; i < str.length; i++) out += table[str.charCodeAt(i) % table.length];
  return out;
}
function mapFull(str) {
  let out = "";
  for (let i = 0; i < str.length; i++) out += HKEY_CHARSET[str.charCodeAt(i) % HKEY_CHARSET.length];
  return out;
}
function dbl(v) { return (v & 128) ? (((v << 1) ^ 27) & 255) : (v << 1); }
function mixColumns(e) {
  const q = (v) => dbl(v) ^ v;
  const m = (v) => q(dbl(v));
  const y = (v) => m(q(dbl(v)));
  const g = (v) => y(v) ^ m(v) ^ q(v);
  return [
    g(e[0]) ^ y(e[1]) ^ m(e[2]) ^ q(e[3]),
    q(e[0]) ^ g(e[1]) ^ y(e[2]) ^ m(e[3]),
    m(e[0]) ^ q(e[1]) ^ g(e[2]) ^ y(e[3]),
    y(e[0]) ^ m(e[1]) ^ q(e[2]) ^ g(e[3]),
  ];
}
function calcHkey(path, time, nonce) {
  const norm = "/" + path.split("/").filter(Boolean).join("/") + "/";
  const comps = [mapSlice(String(time), -2), mapFull(norm), mapFull(nonce)];
  let combined = "";
  const max = Math.max(comps[0].length, comps[1].length, comps[2].length);
  for (let i = 0; i < max; i++) {
    for (const c of comps) if (i < c.length) combined += c[i];
  }
  const digest = md5(combined.slice(0, 20));
  const tail = digest.slice(-6).split("").map((c) => c.charCodeAt(0));
  const sum = mixColumns(tail).reduce((a, b) => a + b, 0) + tail[4] + tail[5];
  const checksum = String(sum % 100).padStart(2, "0");
  return mapSlice(digest.substring(0, 5), -4) + checksum;
}


// ---- 纯 JS SHA-256 / HMAC（生成 _rnd 写接口签名）----
function sha256Bytes(input) {
  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const bytes = input.slice();
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, 8 * i)) & 0xff);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let chunk = 0; chunk < bytes.length; chunk += 64) {
    const w = new Array(64);
    for (let i = 0; i < 16; i++) {
      const j = chunk + i * 4;
      w[i] = (bytes[j] << 24) | (bytes[j+1] << 16) | (bytes[j+2] << 8) | bytes[j+3];
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i-15],7) ^ rotr(w[i-15],18) ^ (w[i-15] >>> 3);
      const s1 = rotr(w[i-2],17) ^ rotr(w[i-2],19) ^ (w[i-2] >>> 10);
      w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
    }
    let [a,b,c,d,e,f,g,hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0;
      d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h = [(h[0]+a)|0,(h[1]+b)|0,(h[2]+c)|0,(h[3]+d)|0,(h[4]+e)|0,(h[5]+f)|0,(h[6]+g)|0,(h[7]+hh)|0];
  }
  const out = [];
  for (const word of h) for (let i = 3; i >= 0; i--) out.push((word >>> (8 * i)) & 0xff);
  return out;
}
function strBytes(str) {
  const s = unescape(encodeURIComponent(String(str)));
  const out = [];
  for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 0xff);
  return out;
}
function hmacSha256Hex(key, message) {
  let k = strBytes(key);
  if (k.length > 64) k = sha256Bytes(k);
  while (k.length < 64) k.push(0);
  const inner = k.map((b) => b ^ 0x36).concat(strBytes(message));
  const outer = k.map((b) => b ^ 0x5c).concat(sha256Bytes(inner));
  return sha256Bytes(outer).map((b) => (b < 16 ? "0" : "") + b.toString(16)).join("");
}
function calcRnd(nonce, time) {
  const salt = "Z7mFG4tQp9Ws2LxB8";
  return "15:" + hmacSha256Hex(salt, salt + nonce + time + ":" + nonce);
}

// 保留抓包 URL 的设备/App 参数，签名参数全部按当前时间重生成
function signedUrl(savedUrl, path) {
  const now = Math.floor(Date.now() / 1000);
  const nonce = md5(now + "" + Date.now() + Math.random()).toUpperCase();
  const params = [];
  if (savedUrl && HOME_RE.test(savedUrl)) {
    const query = savedUrl.split("?")[1] || "";
    for (const pair of query.split("&")) {
      if (!pair) continue;
      const key = pair.split("=")[0];
      if (["hkey", "_time", "nonce", "_rnd", "time_"].indexOf(key) >= 0) continue;
      params.push(pair);
    }
  }
  params.push("hkey=" + calcHkey(path, now, nonce));
  params.push("_time=" + now);
  params.push("nonce=" + nonce);
  params.push("_rnd=" + encodeURIComponent(calcRnd(nonce, now)));
  return "https://api.xiaoheihe.cn" + path + "?" + params.join("&");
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

// ---- cron 模式：sign_v3 签到，get_sign_state 核对才报成功 ----
function parseSignState(res) {
  try {
    const r = res.result || {};
    const state = r.state || r.sign_state || r.status || "";
    const signed =
      state === "finish" || state === "ignore" || state === "signed" ||
      r.is_sign === 1 || r.is_sign === true || r.signed === true ||
      r.today_sign === 1 || r.today_sign === true;
    return { signed: signed, streak: r.sign_in_streak || r.streak || null };
  } catch (e) {}
  return { signed: false, streak: null };
}

function checkIn() {
  const cookie = readVal(COOKIE_KEY);
  const savedUrl = readVal(URL_KEY);
  const ua = readVal(UA_KEY);
  if (!cookie) {
    notify("小黑盒签到", "签到失败", "未找到 Cookie，请先打开小黑盒 App 触发抓包");
    return $done({});
  }

  getJson(signedUrl(savedUrl, "/task/sign_v3/sign"), cookie, ua, (signErr, signRes) => {
    const signMsg = signRes ? sanitize(signRes.msg || "") : "";
    const alreadySigned = /已签到|已经签到/.test(signMsg) ||
      parseSignState(signRes || {}).signed;
    const signOk = !signErr && signRes && signRes.status === "ok";
    const streak = parseSignState(signRes || {}).streak;

    const verify = (paths, index) => {
      if (index >= paths.length) {
        if (alreadySigned) {
          notify("小黑盒签到", "今日已签到", signMsg || "服务器返回已签到");
        } else {
          notify(
            "小黑盒签到",
            "签到结果不确定",
            "未能核对到签到完成，请打开小黑盒 App 确认" +
              (signMsg ? "（" + signMsg + "）" : "")
          );
        }
        return $done({});
      }
      getJson(signedUrl(savedUrl, paths[index]), cookie, ua, (err, res) => {
        let signed = false;
        let days = streak;
        if (!err && res) {
          if (paths[index].indexOf("list_v2") >= 0) {
            const task = findSignTask(res);
            signed = !!(task && task.state === "finish");
            if (task && task.streak) days = task.streak;
          } else {
            const st = parseSignState(res);
            signed = st.signed;
            if (st.streak) days = st.streak;
          }
        }
        if (signed) {
          notify(
            "小黑盒签到",
            alreadySigned || !signOk ? "今日已签到" : "签到成功",
            days ? "已连续签到 " + days + " 天" : "签到已完成"
          );
          return $done({});
        }
        verify(paths, index + 1);
      });
    };
    verify(
      ["/task/sign_v4/get_sign_state", "/task/sign_v3/get_sign_state", "/task/list_v2/"],
      0
    );
  });
}

if (typeof $request !== "undefined") {
  capture();
} else {
  checkIn();
}
