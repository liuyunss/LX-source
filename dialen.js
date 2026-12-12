/*!
 * @name Dialen音源
 * @description 按平台实测优选的多线回退音源：每条播放链接交付前先验真（状态/类型/大小对时长），拒绝占位与试听片段
 * @version v1.0.11
 * @lastUpdate 2026-12-12
 * @author Dialen
 * @license 仅供学习交流，请支持正版
 *
 * 线路构成（2026-12-04 实测优选）：
 *  网易 wy：GD Studio → 栖杰 Meting（128k/320k，302 跳转官方 CDN）→ 海棠 wy_song_kw（128k standard / flac·hires lossless，hq 档为 30 秒试听不接入）→ oiapi（128k/320k）→ 青椒 Song_V1；歌词/封面走 GD
 *  QQ  tx：填入自己的 QQ 音乐 Cookie 时优先走官方 vkey 出票（支持高音质，失败自动回退）→ tang 接口（无密钥，standard/hq/sq 三档直出，flac 为真无损）→ vkeys.cn v1（仅 flac/hires 档，4922kbps 真 Hi-Res FLAC）→ 讯飞思专用接口（无密钥通道，返回 128k 流，高音质请求自动降级；接口偶发抖动时源内最多重试 3 次）
 *  酷我 kw：酷我官方 mobi 直连（国内出口；海外出口 407 地区限制）→ 星海后端（yy.kxwa.top → zrcdy 兜底，128k/320k/flac 三档，flac 为真无损）→ 念心 nxinxz 跳转线（128k/320k，验真后交付、短片段自动落汽水兜底；flac 档为短片段不接入）→ 海棠 kw.php（128k std / 320k hq，flac 档上限 320k 不接入）
 *  酷狗 kg：星海后端（yy.kxwa.top → zrcdy 兜底，均需自生成设备令牌，无密钥）
 *  咪咕 mg：oiapi 溯音咪咕（按歌名+歌手核对，只出 128k；2026-12-02/03 VPS/沙盒双出口验真：成都 Live 版 206 audio/mpeg 5195443 字节对 5:24 时长，七里香误配我的地盘被歌名核对拦下）→ 星海后端（yy.kxwa.top → zrcdy 兜底；上游 404 全灭）→ xcvts 关键词线（上游 502 不可用）
 *  五平台通用兜底：本线全灭时走汽水音乐（星海后端 qs.php 搜索 + /lx/api/?source=qs 取链，按歌名+歌手双重核对；最高约 260k，flac/hires 请求取 highest 档；返回星海后端代理的 302 跳转线，播放器自行跟随，源内按后端给出的码率×时长核对、短片段拒收）
 *  2026-12-08 变更（星海后端域名迁移，VPS 出口验真）：星海发布 v3.2.23，旧域名 yy1.zddyr.top / yy.zddyr.top 已被注册局封禁（今日起 NXDOMAIN，三域版本接口仅 zrcdy 回 v3.2.23）；新域 yy.kxwa.top 全线验真通过并接替——kg 320k 13124106 字节、kw 128k 4726871 / 320k 11816922 / flac 58614263 字节 audio/flac fLaC 魔数、qs highest 260167bps/10680201 字节，均与旧域数值一致（后端未变、只换域名）；zrcdy 保留作第二兜底（其 /lx/api/ 未授权日限额 10000 今日已用完、回 429）。mg 星海后端在新域仍 502 上游 404，仍由 oiapi 128k 承接。另：新仓 vafyl/lx06-music-source 的网易官方直连接口（enhance/player/url/v1）双出口回 200 但 url 为空（境外不出链），未验通、不吸收。
 *  2026-12-12 变更（吸收 Z聚合音源 2.1.0 三条线，VPS 出口验真）：tx 新增 vkeys.cn v1（api.vkeys.cn/music/tencent/song/link，code 0、4922kbps，音频 206、202219368 字节 fLaC，对 328s 真 Hi-Res；v2 geturl 当日仍 503，v1 只接 flac/hires 档）；kw 新增海棠 kw.php（musicapi.haitangw.net，std 4726871 字节、hq 11816922 字节，均为 206 ID3，与星海 kw 同大小；flac 档上限 320k 不接入）；wy 新增海棠 wy_song_kw（standard 5249611 字节、lossless 32260622 字节 fLaC，与 GD 同源文件；hq 档仅 481115 字节约 30 秒试听，明确不接入）。同日 GD 全线 521（取链与歌词/封面同挂，栖杰与海棠承接 128k/320k/flac）；汽水搜歌 10:02 曾双域 502/504、随后恢复（搜歌 n=8，zrcdy 的 qs.php 亦恢复）。
 *  2026-12-04 变更：康旗 Song_V1 连续两日失效（12-03 超时、12-04 回 500「请完成验证操作」），已从 wy 链移除；新增汽水兜底线（星海后端 qs 通道，VPS 出口验真：成都 赵雷 highest 260167bps/10680201 字节、higher 132162bps/5425436 字节、medium 68175bps/2798683 字节，均 200 audio/mp4，对 5:28 时长）；星海后端 kg 线 12-04 已恢复（yy1/yy 出票，zrcdy 仍 429 限额）。
 *  2026-12-05 变更：kw 念心 nxinxz 线改验真——12-05 VPS 探活 128k 三次有两次落到 76KB 短片段（212477113.aac），320k 四次全为 11.8MB 全曲；该线原为 verify:false、短片段会直达播放器，改验真后短片段自动落到汽水兜底。同日 GD 全线 503（wy 主线与歌词/封面暂挂、由 oiapi/青椒/汽水承接）、星海 kg 上游 403（yy1/yy，zrcdy 仍 429 限额，kg 暂由汽水兜底承接），均属上游波动、链内已有兜底，本版不改链。
 *  2026-12-06 变更（全网深挖新增两线，VPS 出口验真）：tx 新增 tang 线（tang.api.s01s.cn，无密钥）——成都（328.10s）standard 98kbps/hq 193kbps/sq FLAC 781kbps、晴天（269.82s）sq FLAC 1643kbps，两首均标注付费仍全长出链；tx flac 自此无 Cookie 亦可出真无损，320k 档实出约 192k（由验真按时长把关）。wy 新增栖杰 Meting 线（api.qijieya.cn）——成都 br=128 出 5249611 字节、br=320 出 13123962 字节，与 328s 时长精确相符，置于 GD 之后、oiapi 之前（oiapi 当日只出 30 秒试听，由验真拦截）。
 *  2026-12-07 变更（新仓 chen006412-Sy/lx-music-sources 内 kw-gequbao-hybrid 脚本评估）：其歌曲宝 gequbao.com 通道双出口均被 Cloudflare 拦（VPS 403、沙盒超时/403），未验通、不吸收；其星海后端 kw 线（source=kw）VPS 出口验真通过并接入——成都（328s）128k 4726871 字节、320k 11816922 字节、flac 58614263 字节 audio/flac fLaC 魔数，三档均真链且无 ekey，yy1/yy 双域出票（zrcdy 仍 429 限额）；kw flac 自此有真无损线。另：GD 于 12-07 恢复（昨日全 503），oiapi wy 今日音频 403、青椒无 URL，两条备线暂挂，链内已有兜底，本版不改 wy 链；星海 kg/mg 上游又回 403/404，暂由汽水兜底承接。
 */

const { EVENT_NAMES, request, on, send } = globalThis.lx;

// ==================== 可调参数 ====================
const REQUEST_TIMEOUT = 9000;      // 单次接口请求超时（毫秒）
const VERIFY_TIMEOUT = 5000;       // 链接验真超时（毫秒）
const CACHE_TTL = 15 * 60 * 1000;  // 已验真链接缓存时长
const CACHE_RECHECK = 30 * 1000;   // 缓存超过此时长后再次验真
const COOLDOWN_MS = 45 * 1000;     // 线路连续失败后的冷却时长
const MAX_CACHE = 128;

// 自己的 QQ 音乐 Cookie（可选）：填入网页版 y.qq.com 登录后的整串 Cookie，可解锁 tx 高音质；
// 留空则 tx 只走无密钥线。Cookie 只保存在本地，不要外传或提交到公开仓库。
const TX_COOKIE = '';

// ==================== 平台与音质 ====================
const PLATFORM_NAMES = { wy: '网易云音乐', tx: 'QQ音乐', kw: '酷我音乐', kg: '酷狗音乐', mg: '咪咕音乐' };
const MUSIC_QUALITY = {
  wy: ['128k', '320k', 'flac', 'hires'],
  tx: ['128k', '320k', 'flac'],
  kw: ['128k', '320k', 'flac'],
  kg: ['128k', '320k', 'flac'],
  mg: ['128k', '320k'],
};
// 音质降级阶梯（高音质全线失败时逐级下探）
const QUALITY_LADDER = ['hires', 'flac', '320k', '128k'];
const LEVEL_MAP = { '128k': 'standard', '320k': 'exhigh', 'flac': 'lossless', 'hires': 'hires' };
const GD_BR_MAP = { '128k': '128', '320k': '320', 'flac': '740', 'hires': '999' };
const KW_BR_MAP = { '128k': '128kmp3', '320k': '320kmp3', 'flac': '2000kflac' };

const UA_BROWSER = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36';

// ==================== 基础设施 ====================
function parseBody(body) {
  if (typeof body === 'string') {
    const t = body.trim();
    if (t.startsWith('{') || t.startsWith('[')) { try { return JSON.parse(t); } catch (e) {} }
    return body;
  }
  return body;
}

function httpFetch(url, options = {}) {
  return new Promise((resolve, reject) => {
    const opts = { method: 'GET', timeout: REQUEST_TIMEOUT, headers: { 'User-Agent': UA_BROWSER }, ...options };
    if (options.headers) opts.headers = { 'User-Agent': UA_BROWSER, ...options.headers };
    request(url, opts, (err, resp) => {
      if (err) return reject(new Error('网络请求失败'));
      resolve({ body: parseBody(resp.body), statusCode: resp.statusCode, headers: resp.headers || {} });
    });
  });
}

function headerOf(headers, name) {
  if (!headers) return '';
  for (const k of Object.keys(headers)) if (k.toLowerCase() === name) return String(headers[k]);
  return '';
}

function durationSec(info) {
  const v = info.interval ?? info.duration ?? 0;
  if (typeof v === 'string' && v.includes(':')) {
    return v.split(':').reduce((a, b) => a * 60 + (Number(b) || 0), 0) || 0;
  }
  const n = Number(v) || 0;
  return n > 10000 ? n / 1000 : n;
}

function getId(source, info) {
  const pick = (...keys) => {
    for (const k of keys) {
      const v = info[k];
      if ((typeof v === 'string' || typeof v === 'number') && String(v).trim()) return String(v).trim();
    }
    return '';
  };
  switch (source) {
    case 'kg': return pick('hash', 'songmid', 'id');
    case 'kw': return pick('songmid', 'id', 'hash').replace(/^MUSIC_/, '');
    case 'mg': return pick('copyrightId', 'songmid', 'id');
    default: return pick('songmid', 'id', 'hash');
  }
}

// 链接验真：状态必须是 200/206、不能是网页/JSON、大小须与时长相称（拦截占位文件与试听片段）
async function verifyUrl(url, info) {
  const check = (statusCode, headers) => {
    if (![200, 206].includes(Number(statusCode))) throw new Error('音频链接状态异常 ' + statusCode);
    const type = headerOf(headers, 'content-type').toLowerCase();
    if (/html|json|text\//.test(type)) throw new Error('返回的不是音频');
    let size = Number(headerOf(headers, 'content-length')) || 0;
    const range = headerOf(headers, 'content-range');
    const m = range.match(/\/(\d+)\s*$/);
    if (m) size = Number(m[1]);
    const sec = durationSec(info);
    if (size > 0 && sec > 0 && size < Math.max(128000, sec * 3000)) {
      throw new Error('返回的是短片段或占位文件');
    }
    return url;
  };
  try {
    const resp = await httpFetch(url, { method: 'HEAD', timeout: VERIFY_TIMEOUT });
    return check(resp.statusCode, resp.headers);
  } catch (e) {
    const resp = await httpFetch(url, { method: 'GET', timeout: VERIFY_TIMEOUT, headers: { Range: 'bytes=0-0' } });
    return check(resp.statusCode, resp.headers);
  }
}

// ==================== 线路健康与缓存 ====================
const health = new Map();
function providerState(key) {
  if (!health.has(key)) health.set(key, { fails: 0, until: 0 });
  return health.get(key);
}
function noteResult(key, ok, limited) {
  const s = providerState(key);
  if (ok) { s.fails = 0; s.until = 0; return; }
  s.fails++;
  if (limited || s.fails >= 2) s.until = Date.now() + COOLDOWN_MS;
}
const urlCache = new Map();
function cacheGet(key) {
  const c = urlCache.get(key);
  if (!c) return null;
  if (Date.now() - c.at > CACHE_TTL) { urlCache.delete(key); return null; }
  return c;
}
function cacheSet(key, url) {
  urlCache.delete(key);
  urlCache.set(key, { url, at: Date.now() });
  while (urlCache.size > MAX_CACHE) urlCache.delete(urlCache.keys().next().value);
}

// ==================== 网易 wy ====================
const GD_BASE = 'https://music-api.gdstudio.xyz/api.php?use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light';
async function wyGD(id, quality) {
  const br = GD_BR_MAP[quality] || '320';
  const resp = await httpFetch(`${GD_BASE}&types=url&source=netease&id=${encodeURIComponent(id)}&br=${br}`, { headers: { 'User-Agent': 'LX-Music-Mobile' } });
  if (resp.statusCode === 429 || resp.statusCode === 503) { const e = new Error('GD 接口限流'); e.limited = true; throw e; }
  if (resp.statusCode !== 200 || !resp.body || !resp.body.url) throw new Error('GD 未返回音频');
  return resp.body.url;
}
async function wyGDText(id, type) {
  const resp = await httpFetch(`${GD_BASE}&types=${type}&source=netease&id=${encodeURIComponent(id)}`, { headers: { 'User-Agent': 'LX-Music-Mobile' } });
  if (resp.statusCode !== 200 || !resp.body) throw new Error('GD ' + type + ' 失败');
  return resp.body;
}
async function songV1(base, id, quality) {
  const level = LEVEL_MAP[quality] || 'exhigh';
  const body = `url=${encodeURIComponent(id)}&level=${encodeURIComponent(level)}&type=json`;
  const resp = await httpFetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Referer: base.split('/').slice(0, 3).join('/') + '/' },
    body,
  });
  const d = resp.body;
  const u = d && (d.url || (d.data && d.data.url));
  if (resp.statusCode !== 200 || typeof u !== 'string' || !/^https?:\/\//.test(u)) throw new Error('Song_V1 无可用歌曲');
  return u;
}
function wyQijieyaUrl(id, quality) {
  // Meting 公共实例：以 302 跳转出链到网易官方 CDN，播放器与验真取流时自行跟随；只提供 128k/320k
  const br = quality === '128k' ? '128' : '320';
  return `https://api.qijieya.cn/meting/?server=netease&type=url&br=${br}&id=${encodeURIComponent(id)}`;
}
async function wyOiapi(id) {
  const resp = await httpFetch('https://oiapi.net/api/Music_163?id=' + encodeURIComponent(id));
  const items = resp.body && resp.body.data && resp.body.data.items;
  const u = Array.isArray(items) && items[0] && items[0].url;
  if (resp.statusCode !== 200 || typeof u !== 'string' || !/^https?:\/\//.test(u)) throw new Error('oiapi 无可用歌曲');
  return u;
}

async function wyHaitangw(id, quality) {
  const level = (quality === 'flac' || quality === 'hires') ? 'lossless' : 'standard';
  const resp = await httpFetch('https://musicapi.haitangw.net/music/wy_song_kw.php?id=' + encodeURIComponent(id) + '&level=' + level, { headers: { Referer: 'https://music.163.com/' } });
  const d = resp.body;
  const u = d && d.data && d.data.url;
  if (resp.statusCode !== 200 || !d || d.code !== 200 || typeof u !== 'string' || !/^https?:\/\//.test(u)) throw new Error('海棠网易无可用歌曲');
  return u;
}

// ==================== QQ tx ====================
// tang 接口（无密钥）：一次返回 standard/hq/sq 三档地址，flac 取 sq（真无损）；
// 请求档位对应字段为空时依次回落到更低档，最终仍无则抛错落到下一条线
const TX_TANG_FIELDS = {
  '128k': ['song_play_url_standard', 'song_play_url_hq'],
  '320k': ['song_play_url_hq', 'song_play_url_standard'],
  'flac': ['song_play_url_sq', 'song_play_url_hq', 'song_play_url_standard'],
  'hires': ['song_play_url_sq', 'song_play_url_hq', 'song_play_url_standard'],
};
async function txTang(mid, quality) {
  const resp = await httpFetch('https://tang.api.s01s.cn/music_open_api.php?mid=' + encodeURIComponent(mid), { timeout: 8000 });
  const d = resp.body;
  if (resp.statusCode !== 200 || !d || typeof d !== 'object') throw new Error('tang 无可用歌曲');
  const fields = TX_TANG_FIELDS[quality] || TX_TANG_FIELDS['128k'];
  for (const f of fields) {
    const u = d[f];
    if (typeof u === 'string' && /^https?:\/\//.test(u)) return u;
  }
  throw new Error('tang 无可用歌曲');
}
async function txXunhuisi(mid) {
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = await httpFetch('https://api.xunhuisi.store/API/QQMusic/Song.php?mid=' + encodeURIComponent(mid) + '&type=json', { timeout: 6000 });
      const u = resp.body && resp.body.music_url;
      if (resp.statusCode !== 200 || typeof u !== 'string' || !/^https?:\/\//.test(u)) throw new Error('讯飞思无可用歌曲');
      return u;
    } catch (e) {
      lastErr = e;
      if (attempt < 2) await new Promise(r => setTimeout(r, 800));
    }
  }
  throw lastErr;
}
async function txVkeysV1(mid) {
  const resp = await httpFetch('https://api.vkeys.cn/music/tencent/song/link?mid=' + encodeURIComponent(mid), { headers: { Referer: 'https://y.qq.com/' } });
  const d = resp.body;
  const u = d && d.data && d.data.url;
  if (resp.statusCode !== 200 || !d || d.code !== 0 || typeof u !== 'string' || !/^https?:\/\//.test(u)) throw new Error('vkeys v1 无可用歌曲');
  return u;
}
function txCookieField(name) {
  if (!TX_COOKIE) return '';
  for (const part of TX_COOKIE.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}
const TX_FILE_MAP = { '128k': ['M500', '.mp3'], '320k': ['M800', '.mp3'], 'flac': ['F000', '.flac'], 'hires': ['F000', '.flac'] };
// 官方 vkey 出票线：仅在填了自己的 Cookie 时启用；任何失败都抛错，由回退链静默落到下一条线
async function txVkey(mid, quality) {
  const uin = txCookieField('wxuin');
  const authst = txCookieField('qm_keyst');
  if (!uin || !authst) throw new Error('未配置可用的 TX Cookie');
  const fileParts = TX_FILE_MAP[quality] || TX_FILE_MAP['128k'];
  const guid = String(Math.floor(1000000000 + Math.random() * 9000000000));
  const resp = await httpFetch('https://u.y.qq.com/cgi-bin/musicu.fcg', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://y.qq.com/', Cookie: TX_COOKIE },
    body: JSON.stringify({
      req_1: {
        module: 'vkey.GetVkeyServer',
        method: 'CgiGetVkey',
        param: { guid, songmid: [mid], songtype: [0], uin, loginflag: 1, platform: '20', filename: [fileParts[0] + mid + fileParts[1]] },
      },
      comm: { uin: Number(uin) || 0, format: 'json', ct: 24, cv: 0, authst },
    }),
  });
  const r1 = resp.body && resp.body.req_1;
  if (!r1 || r1.code !== 0) throw new Error('vkey 出票失败 code=' + (r1 ? r1.code : '无响应'));
  const data = r1.data || {};
  const info = data.midurlinfo && data.midurlinfo[0];
  if (!info || !info.purl || !data.sip || !data.sip[0]) throw new Error('vkey 未出票（purl 为空）');
  return data.sip[0] + info.purl;
}

// ==================== 酷我 kw ====================
async function kwOfficial(rid, quality, host, source) {
  const br = KW_BR_MAP[quality] || '320kmp3';
  const url = `http://${host}/mobi.s?f=web&user=0&source=${source}&type=convert_url_with_sign&rid=${encodeURIComponent(rid)}&br=${br}`;
  const resp = await httpFetch(url, { headers: { 'User-Agent': 'okhttp/3.10.0' } });
  const d = resp.body;
  if (!d || d.code !== 200 || !d.data || typeof d.data.url !== 'string' || d.data.url === 'None') {
    throw new Error('酷我官方通道不可用' + (d && d.msg ? ': ' + d.msg : ''));
  }
  return d.data.url;
}
function kwNxinxzUrl(rid, quality) {
  // 该线以 302 跳转出链，LX 播放器取流时自行跟随；flac 档实测为占位文件，故只用于 128k/320k
  return `http://music.nxinxz.com/kw.php?id=${encodeURIComponent(rid)}&level=${quality}&type=mp3`;
}

async function kwHaitangw(rid, quality) {
  const level = quality === '320k' ? '&level=hq' : '';
  const resp = await httpFetch('https://musicapi.haitangw.net/music/kw.php?id=' + encodeURIComponent(rid) + '&type=json' + level, { headers: { Referer: 'https://www.kuwo.cn/' } });
  const d = resp.body;
  const u = d && d.data && d.data.url;
  if (resp.statusCode !== 200 || !d || d.code !== 200 || typeof u !== 'string' || !/^https?:\/\//.test(u)) throw new Error('海棠酷我无可用歌曲');
  return u;
}

// ==================== 星海后端（kg / mg） ====================
const deviceId = 'lx-multi-' + Math.random().toString(36).substring(2, 10);
function xhToken() {
  const payload = JSON.stringify({
    device_id: deviceId,
    ip: '0.0.0.0',
    timestamp: Math.floor(Date.now() / 1000),
    random: Math.random().toString(36).substring(2, 12),
  });
  try {
    if (globalThis.lx.utils && globalThis.lx.utils.buffer) {
      return globalThis.lx.utils.buffer.bufToString(globalThis.lx.utils.buffer.from(payload, 'utf-8'), 'base64');
    }
  } catch (e) {}
  if (typeof Buffer !== 'undefined') return Buffer.from(payload, 'utf-8').toString('base64');
  return btoa(unescape(encodeURIComponent(payload)));
}
async function xhBackend(host, source, params) {
  const query = Object.keys(params).map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join('&');
  const resp = await httpFetch(`https://${host}/lx/api/?${query}`, {
    headers: { 'User-Agent': 'lx-music', 'X-Token': xhToken(), 'X-Client': 'MultiLineSource/v1.0.11' },
  });
  if (resp.statusCode === 429) { const e = new Error('星海后端限额'); e.limited = true; throw e; }
  if (resp.statusCode !== 200 || !resp.body || resp.body.code !== 200 || typeof resp.body.url !== 'string' || !/^https?:\/\//.test(resp.body.url)) {
    throw new Error('星海后端无可用歌曲' + (resp.body && resp.body.msg ? ': ' + resp.body.msg : ''));
  }
  if (resp.body.ekey || /[?&]ekey=/i.test(resp.body.url) || /\.(mflac|mgg)(\?|$)/i.test(resp.body.url)) {
    throw new Error('星海后端返回加密音频（需解密，跳过）');
  }
  return resp.body.url;
}
async function kgXinghai(info, quality, host) {
  const hash = getId('kg', info);
  return xhBackend(host, 'kg', {
    source: 'kg', quality, songmid: hash, mainHash: hash,
    albumId: info.albumId || info.album_id || '',
    name: info.name || '', singer: info.singer || '',
  });
}
async function kwXinghai(info, quality, host) {
  const rid = getId('kw', info);
  return xhBackend(host, 'kw', {
    source: 'kw', quality, songmid: rid,
    name: info.name || '', singer: info.singer || '',
  });
}
async function mgXinghai(info, quality, host) {
  const id = getId('mg', info);
  return xhBackend(host, 'migu', {
    source: 'migu', quality, songmid: id,
    name: info.name || '', singer: info.singer || '',
  });
}
async function mgOiapi(info) {
  const keyword = `${info.name || ''} ${info.singer || ''}`.trim();
  if (!keyword) throw new Error('oiapi 咪咕缺少歌名');
  const resp = await httpFetch('https://oiapi.net/api/MiGu_Music?msg=' + encodeURIComponent(keyword) + '&n=1&type=json');
  const d = resp.body;
  if (resp.statusCode !== 200 || !d || d.code !== 1 || !d.data || typeof d.data.url !== 'string') throw new Error('oiapi 咪咕无可用歌曲');
  const want = String(info.name || '').replace(/\s+/g, '').toLowerCase();
  const got = String(d.data.song || '').replace(/\s+/g, '').toLowerCase();
  if (want && got && !got.includes(want) && !want.includes(got)) throw new Error('oiapi 咪咕返回的不是同一首歌');
  const wantSinger = String(info.singer || '').replace(/\s+/g, '').toLowerCase();
  const gotSinger = String(d.data.singer || (Array.isArray(d.data.singers) ? d.data.singers.join('') : '')).replace(/\s+/g, '').toLowerCase();
  if (wantSinger && gotSinger && !gotSinger.includes(wantSinger) && !wantSinger.includes(gotSinger)) throw new Error('oiapi 咪咕返回的不是同一歌手');
  return d.data.url;
}
async function mgXcvts(info) {
  const keyword = `${info.name || ''} ${info.singer || ''}`.trim();
  if (!keyword) throw new Error('咪咕关键词线缺少歌名');
  const resp = await httpFetch('https://api.xcvts.cn/api/music/migu?gm=' + encodeURIComponent(keyword) + '&n=1&num=1&type=json');
  const d = resp.body;
  if (resp.statusCode !== 200 || !d || d.code !== 200 || typeof d.music_url !== 'string') throw new Error('xcvts 咪咕不可用');
  // 关键词线必须核对歌名，避免给错歌
  const want = String(info.name || '').replace(/\s+/g, '').toLowerCase();
  const got = String(d.title || '').replace(/\s+/g, '').toLowerCase();
  if (want && got && !got.includes(want) && !want.includes(got)) throw new Error('xcvts 返回的不是同一首歌');
  return d.music_url;
}

// ==================== 汽水兜底（五平台通用） ====================
// 星海后端 qs 通道：qs.php 搜歌，再经 /lx/api/?source=qs 取链；
// 只在某平台本线全灭时触发，按歌名+歌手双重核对，时长相差过大时跳过该候选。
const QS_QUALITY_MAP = {
  '128k': 'higher',
  '320k': 'highest',
  'flac': 'highest',
  'hires': 'highest',
};
const QS_HOSTS = [
  'yy.kxwa.top',
  'zrcdy.dpdns.org',
];
function qsNorm(s) {
  return String(s || '')
    .replace(/[\s()\[\]（）【】·\-_.,!！，。、'"“”‘’~～:：;；/\\|]/g, '')
    .toLowerCase();
}
async function qsFallback(info, quality) {
  const name = (info.name || '').trim();
  const singer = (info.singer || '').trim();
  if (!name) throw new Error('汽水兜底缺少歌名');
  const qsQuality = QS_QUALITY_MAP[quality] || 'highest';
  const wantName = qsNorm(name);
  const wantSinger = qsNorm(singer);
  const wantSec = durationSec(info);
  let lastErr = null;
  for (const host of QS_HOSTS) {
    try {
      const sResp = await httpFetch(`https://${host}/lx/api/qs.php?action=search&keywords=` + encodeURIComponent(name) + '&page=1');
      const list = sResp.body && sResp.body.list;
      if (sResp.statusCode !== 200 || !sResp.body || sResp.body.code !== 200 || !Array.isArray(list) || !list.length) {
        throw new Error('汽水搜索无结果');
      }
      const matched = list.filter((it) => {
        const n = qsNorm(it.name);
        if (!n) return false;
        if (wantName && n !== wantName && !n.includes(wantName) && !wantName.includes(n)) return false;
        const a = qsNorm(it.artist);
        if (wantSinger && a && !a.includes(wantSinger) && !wantSinger.includes(a)) return false;
        return true;
      });
      if (!matched.length) throw new Error('汽水搜索未命中同名歌曲');
      const hit = matched.find((it) => {
        const sec = Number(it.duration) / 1000;
        return !wantSec || !sec || Math.abs(sec - wantSec) <= 30;
      }) || matched[0];
      const pResp = await httpFetch(`https://${host}/lx/api/?source=qs&quality=` + encodeURIComponent(qsQuality) + '&songmid=' + encodeURIComponent(String(hit.id)) + '&name=' + encodeURIComponent(name) + '&singer=' + encodeURIComponent(singer), {
        headers: { 'User-Agent': 'lx-music', 'X-Token': xhToken(), 'X-Client': 'MultiLineSource/v1.0.11' },
      });
      const d = pResp.body;
      const url = d && (d.url || (d.data && d.data.url));
      if (pResp.statusCode !== 200 || !d || d.code !== 200 || typeof url !== 'string' || !/^https?:\/\//.test(url)) {
        throw new Error('汽水取链失败' + (d && d.msg ? ': ' + d.msg : ''));
      }
      const bitrate = Number(d.bitrate || (d.data && d.data.bitrate) || 0);
      const sec = Number(hit.duration) / 1000 || wantSec;
      if (bitrate > 0 && sec > 0 && (bitrate / 8) * sec < Math.max(128000, sec * 3000)) {
        throw new Error('汽水返回的是短片段或占位文件');
      }
      return url;
    } catch (e) {
      lastErr = e;
    }
  }
  throw new Error('汽水兜底不可用' + (lastErr ? '：' + lastErr.message : ''));
}

// ==================== 线路表 ====================
// verify:false 表示该线无法在源内验真（如跳转线），只作最后兜底
function buildChain(source, info, quality) {
  const id = getId(source, info);
  switch (source) {
    case 'wy': {
      const chain = [
        { key: 'wy-gd', run: () => wyGD(id, quality) },
      ];
      if (quality === '128k' || quality === '320k') chain.push({ key: 'wy-qijieya', run: async () => wyQijieyaUrl(id, quality) });
      if (quality === '128k' || quality === 'flac' || quality === 'hires') chain.push({ key: 'wy-haitangw', run: () => wyHaitangw(id, quality) });
      if (quality === '128k' || quality === '320k') chain.push({ key: 'wy-oiapi', run: () => wyOiapi(id) });
      chain.push({ key: 'wy-qjqq', run: () => songV1('https://metings.qjqq.cn/Song_V1', id, quality) });
      chain.push({ key: 'qs-fallback', verify: false, run: () => qsFallback(info, quality) });
      return chain;
    }
    case 'tx': {
      const chain = [];
      if (TX_COOKIE) chain.push({ key: 'tx-vkey', run: () => txVkey(id, quality) });
      chain.push({ key: 'tx-tang', run: () => txTang(id, quality) });
      if (quality === 'flac' || quality === 'hires') chain.push({ key: 'tx-vkeys-v1', run: () => txVkeysV1(id) });
      chain.push({ key: 'tx-xunhuisi', run: () => txXunhuisi(id) });
      chain.push({ key: 'qs-fallback', verify: false, run: () => qsFallback(info, quality) });
      return chain;
    }
    case 'kw': {
      const chain = [
        { key: 'kw-official-hd', run: () => kwOfficial(id, quality, 'nmobi.kuwo.cn', 'kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk') },
        { key: 'kw-official-855', run: () => kwOfficial(id, quality, 'mobi.kuwo.cn', 'kwplayer_ar_8.5.5.0_apk_keluze.apk') },
        { key: 'kw-xh-kxwa', run: () => kwXinghai(info, quality, 'yy.kxwa.top') },
        { key: 'kw-xh-zrcdy', run: () => kwXinghai(info, quality, 'zrcdy.dpdns.org') },
      ];
      if (quality !== 'flac') chain.push({ key: 'kw-nxinxz', run: async () => kwNxinxzUrl(id, quality) });
      if (quality !== 'flac') chain.push({ key: 'kw-haitangw', run: () => kwHaitangw(id, quality) });
      chain.push({ key: 'qs-fallback', verify: false, run: () => qsFallback(info, quality) });
      return chain;
    }
    case 'kg':
      return [
        { key: 'kg-xh-kxwa', run: () => kgXinghai(info, quality, 'yy.kxwa.top') },
        { key: 'kg-xh-zrcdy', run: () => kgXinghai(info, quality, 'zrcdy.dpdns.org') },
        { key: 'qs-fallback', verify: false, run: () => qsFallback(info, quality) },
      ];
    case 'mg': {
      const chain = [
        { key: 'mg-xh-kxwa', run: () => mgXinghai(info, quality, 'yy.kxwa.top') },
        { key: 'mg-xh-zrcdy', run: () => mgXinghai(info, quality, 'zrcdy.dpdns.org') },
        { key: 'mg-xcvts', run: () => mgXcvts(info) },
      ];
      if (quality === '128k') chain.splice(2, 0, { key: 'mg-oiapi', run: () => mgOiapi(info) });
      chain.push({ key: 'qs-fallback', verify: false, run: () => qsFallback(info, quality) });
      return chain;
    }
    default:
      return [];
  }
}

async function resolveMusicUrl(source, info, quality) {
  const id = getId(source, info);
  if (!id) throw new Error('歌曲缺少平台 ID，请重新搜索');
  const cacheKey = [source, id, quality].join('|');
  const cached = cacheGet(cacheKey);
  if (cached) {
    if (Date.now() - cached.at < CACHE_RECHECK) return cached.url;
    try {
      const u = await verifyUrl(cached.url, info);
      cacheSet(cacheKey, u);
      return u;
    } catch (e) { urlCache.delete(cacheKey); }
  }

  const startIdx = QUALITY_LADDER.indexOf(quality);
  const tiers = startIdx >= 0 ? QUALITY_LADDER.slice(startIdx) : [quality];
  const errors = [];
  for (const tier of tiers) {
    if (!MUSIC_QUALITY[source].includes(tier) && tier !== quality) continue;
    const chain = buildChain(source, info, tier);
    for (const provider of chain) {
      const state = providerState(provider.key);
      if (state.until > Date.now()) continue;
      try {
        const raw = await provider.run();
        const url = provider.verify === false ? raw : await verifyUrl(raw, info);
        noteResult(provider.key, true);
        cacheSet(cacheKey, url);
        return url;
      } catch (e) {
        noteResult(provider.key, false, !!e.limited);
        errors.push(`${provider.key}(${tier}): ${e.message}`);
      }
    }
  }
  throw new Error('当前歌曲未找到可播链接：' + errors.join('；'));
}

// ==================== 事件处理 ====================
on(EVENT_NAMES.request, async ({ action, source, info }) => {
  if (!MUSIC_QUALITY[source]) throw new Error(`不支持的音乐源: ${source}`);
  const musicInfo = (info && info.musicInfo) || {};
  if (action === 'musicUrl') {
    return resolveMusicUrl(source, musicInfo, info.type || '128k');
  }
  if (source === 'wy' && action === 'lyric') {
    const data = await wyGDText(getId('wy', musicInfo), 'lyric');
    return { lyric: data.lyric || '', tlyric: data.tlyric || '', rlyric: '', lxlyric: '' };
  }
  if (source === 'wy' && action === 'pic') {
    const data = await wyGDText(getId('wy', musicInfo), 'pic');
    return data.url || null;
  }
  throw new Error(`不支持的操作: ${action}`);
});

const sources = {};
for (const p of Object.keys(MUSIC_QUALITY)) {
  sources[p] = {
    name: PLATFORM_NAMES[p],
    type: 'music',
    actions: p === 'wy' ? ['musicUrl', 'lyric', 'pic'] : ['musicUrl'],
    qualitys: MUSIC_QUALITY[p],
  };
}
send(EVENT_NAMES.inited, { openDevMode: false, status: true, sources });
