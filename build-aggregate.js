#!/usr/bin/env node
/**
 * 聚合音源构建脚本 v2（静态拼接版）
 * 将多个已验证可用的子源脚本原样内嵌进单文件聚合源。
 * 不使用 eval/new Function（兼容 LX 桌面端 CSP），每个子源用 IIFE 隔离作用域，
 * 通过临时替换 globalThis.lx 为收集代理来捕获各子源的 on/send。
 * 用法: node build-aggregate.js  (在 LX-source 仓库根目录执行)
 */
const fs = require('fs')
const path = require('path')

const SUBS = [
  {
    name: 'fish_music', version: '1.9.0', author: '大鱼吃小鱼',
    note: '五平台(酷我系+QQ官方CDN)', file: 'fish-music.js',
    homepage: 'https://github.com/pdone/lx-music-source',
  },
  {
    name: '星尘音乐源', version: '1.1.0', author: '星尘',
    note: '全平台多源竞速调度', file: 'xingchen.js',
    homepage: '',
  },
  {
    name: '轻量音源（四平台多源并行）', version: '2.1.0', author: '本地定制',
    note: '酷狗官方CDN直链', file: 'qingliang.js',
    homepage: '',
  },
  {
    name: 'K×H测试', version: 'v1.7.17', author: 'Koneko×HYW',
    note: '网易高音质', file: 'kh.js',
    homepage: '',
  },
]

function subBlock(s, code) {
  return `
// ================= 子源: ${s.name} (代码原样内嵌, 版权归原作者 ${s.author}) =================
(function () {
  var __collected = { handler: null, sources: {}, status: false };
  var __saved = globalThis.lx;
  globalThis.lx = Object.assign({}, __saved, {
    on: function (n, h) { if (n === __EVENT.request) __collected.handler = h; },
    send: function (n, p) {
      if (n === __EVENT.inited) {
        if (p && p.sources) __collected.sources = p.sources;
        __collected.status = !!(p && p.status);
      }
    },
    currentScriptInfo: {
      name: ${JSON.stringify(s.name)}, version: ${JSON.stringify(s.version)},
      author: ${JSON.stringify(s.author)}, description: ${JSON.stringify(s.note)},
      homepage: ${JSON.stringify(s.homepage)}, rawScript: '', 'source-version': ${JSON.stringify(s.version)},
    },
  });
  try {
${code}
  } catch (e) {
    try { console.log('[聚合] 子源加载失败: ${s.name} - ' + (e && e.message)); } catch (_) {}
  } finally {
    globalThis.lx = __saved;
  }
  if (__collected.handler && Object.keys(__collected.sources).length) {
    __loaded.push({ name: ${JSON.stringify(s.name)}, handler: __collected.handler, sources: __collected.sources });
    try { console.log('[聚合] 子源就绪: ${s.name} [' + Object.keys(__collected.sources).join(',') + ']'); } catch (_) {}
  }
})();
`
}

const header = `/*!
 * @name 多源聚合音源
 * @description fish_music + 星尘 + 轻量 + K×H 四源并发聚合，同平台任一成功即返回（子源代码原样内嵌，版权归各原作者，见各段头部注释）
 * @version 2.0.0
 * @author LX-source (子源作者: 大鱼吃小鱼/星尘/本地定制/Koneko×HYW)
 * @homepage https://github.com/liuyunss/LX-source
 * @license 仅供学习交流，请支持正版音乐
 */
var __realLx = globalThis.lx;
if (!__realLx || !__realLx.on || !__realLx.send) throw new Error('播放器未提供 LX 音源接口');
var __EVENT = __realLx.EVENT_NAMES;
var __loaded = [];
`

const footer = `
// ================= 聚合调度 =================
var __platformSubs = {};
for (var __i = 0; __i < __loaded.length; __i++) {
  var __s = __loaded[__i];
  var __ps = Object.keys(__s.sources);
  for (var __j = 0; __j < __ps.length; __j++) {
    var __p = __ps[__j];
    if (!__platformSubs[__p]) __platformSubs[__p] = [];
    __platformSubs[__p].push(__s);
  }
}

function __mergeSources() {
  var merged = {};
  for (var __i = 0; __i < __loaded.length; __i++) {
    var __s = __loaded[__i];
    var __entries = Object.entries(__s.sources);
    for (var __j = 0; __j < __entries.length; __j++) {
      var __p = __entries[__j][0];
      var __meta = __entries[__j][1] || {};
      if (!merged[__p]) merged[__p] = { name: __p, type: 'music', actions: ['musicUrl'], qualitys: [] };
      var __qs = __meta.qualitys || [];
      for (var __k = 0; __k < __qs.length; __k++) {
        if (merged[__p].qualitys.indexOf(__qs[__k]) < 0) merged[__p].qualitys.push(__qs[__k]);
      }
    }
  }
  return merged;
}

function __handleRequest(__req) {
  var __action = __req.action;
  var __source = __req.source;
  var __info = __req.info;
  if (__action !== 'musicUrl') return Promise.reject(new Error('action not support'));
  var __subs = __platformSubs[__source] || [];
  if (!__subs.length) return Promise.reject(new Error('聚合源不支持的音源: ' + __source));
  return new Promise(function (resolve, reject) {
    var __settled = false;
    var __failures = 0;
    var __timer = setTimeout(function () {
      if (!__settled) { __settled = true; reject(new Error('聚合取链超时(25s)')); }
    }, 25000);
    for (var __i = 0; __i < __subs.length; __i++) {
      (function (__s) {
        Promise.resolve(__s.handler({ action: __action, source: __source, info: __info }))
          .then(function (url) {
            if (!__settled) {
              __settled = true;
              clearTimeout(__timer);
              try { console.log('[聚合] ' + __source + ' 命中子源: ' + __s.name); } catch (_) {}
              resolve(String(url));
            }
          })
          .catch(function () {
            __failures++;
            if (__failures >= __subs.length && !__settled) {
              __settled = true;
              clearTimeout(__timer);
              reject(new Error('聚合取链失败: ' + __source + ' 全部 ' + __subs.length + ' 个子源均失败'));
            }
          });
      })(__subs[__i]);
    }
  });
}
__realLx.on(__EVENT.request, __handleRequest);

__realLx.send(__EVENT.inited, {
  status: true,
  openDevTools: false,
  sources: __mergeSources(),
});
`

let out = header
for (const s of SUBS) {
  const code = fs.readFileSync(path.join(__dirname, s.file), 'utf8')
  out += subBlock(s, code)
}
out += footer

const dest = path.join(__dirname, 'juhe.js')
fs.writeFileSync(dest, out)
console.log('构建完成: ' + dest + ' (' + (out.length / 1024).toFixed(1) + ' KB, 子源 ' + SUBS.length + ' 个)')
