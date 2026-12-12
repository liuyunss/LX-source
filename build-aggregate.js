#!/usr/bin/env node
/**
 * LX-Aggregate 聚合音源构建脚本
 * 将多个已验证可用的子源脚本内嵌进单文件聚合源
 * 用法: node build-aggregate.js  (在 LX-source 仓库根目录执行)
 */
const fs = require('fs')
const path = require('path')

const SUBS = [
  { name: 'fish_music', version: '1.9.0', file: 'fish-music.js', note: '五平台(酷我系+QQ官方CDN)' },
  { name: 'xingchen', version: '1.1.0', file: 'xingchen.js', note: '多路竞速调度' },
  { name: 'qingliang', version: '2.1.0', file: 'qingliang.js', note: '酷狗官方CDN' },
  { name: 'kxh', version: 'v1.7.17', file: 'kh.js', note: '网易高音质' },
]

const header = `/*!
 * @name LX-Aggregate 聚合音源
 * @description 四源合一聚合调度：fish(五平台) + 星尘(多路竞速) + 轻量(酷狗官方CDN) + K×H(网易高音质)。同平台并发竞速，任一子源成功即返回；子源加载失败自动跳过。
 * @version 1.0.0
 * @author LX-source (子源作者: fish_music/星尘/轻量/K×H, 见各子源头部)
 * @homepage https://github.com/liuyunss/LX-source
 * @license 仅供学习交流，请支持正版音乐
 */
'use strict';
const __realLx = globalThis.lx;
if (!__realLx || !__realLx.on || !__realLx.send) throw new Error('播放器未提供 LX 音源接口');
const __EVENT = __realLx.EVENT_NAMES;

// ===== 内嵌子源（构建时注入，均已通过真实取链+音频下载双重验证）=====
const __SUB_SOURCES = [
`

const footer = `
];

// ===== 子源加载与隔离 =====
const __loaded = [];
for (const __sub of __SUB_SOURCES) {
  try {
    const __collected = { handler: null, sources: {}, status: false };
    const __proxyLx = Object.assign({}, __realLx, {
      on: (name, handler) => { if (name === __EVENT.request) __collected.handler = handler; },
      send: (name, payload) => {
        if (name === __EVENT.inited) {
          if (payload && payload.sources) __collected.sources = payload.sources;
          __collected.status = !!(payload && payload.status);
        }
      },
      currentScriptInfo: {
        name: __sub.name, version: __sub.version, author: __sub.author || '',
        description: __sub.note || '', homepage: 'https://github.com/liuyunss/LX-source',
        rawScript: __sub.code, 'source-version': __sub.version,
      },
    });
    const __savedLx = globalThis.lx;
    globalThis.lx = __proxyLx;
    try { new Function(__sub.code)(); } finally { globalThis.lx = __savedLx; }
    if (__collected.handler && Object.keys(__collected.sources).length) {
      __loaded.push({ name: __sub.name, handler: __collected.handler, sources: __collected.sources });
      console.log('[聚合] 子源就绪: ' + __sub.name + ' [' + Object.keys(__collected.sources).join(',') + ']');
    } else {
      console.log('[聚合] 子源未就绪(跳过): ' + __sub.name);
    }
  } catch (e) {
    console.log('[聚合] 子源加载失败(跳过): ' + __sub.name + ' - ' + (e && e.message));
  }
}

// ===== 平台索引 =====
const __platformSubs = {};
for (const __s of __loaded) {
  for (const __p of Object.keys(__s.sources)) {
    (__platformSubs[__p] = __platformSubs[__p] || []).push(__s);
  }
}

// ===== 合并音质(取并集) =====
function __mergeSources() {
  const merged = {};
  for (const __s of __loaded) {
    for (const [__p, __meta] of Object.entries(__s.sources)) {
      if (!merged[__p]) {
        merged[__p] = { name: __p, type: 'music', actions: ['musicUrl'], qualitys: [] };
      }
      for (const __q of (__meta.qualitys || [])) {
        if (merged[__p].qualitys.indexOf(__q) < 0) merged[__p].qualitys.push(__q);
      }
    }
  }
  return merged;
}

// ===== 聚合请求处理: 同平台并发竞速, 任一成功即返回 =====
function __handleRequest({ action, source, info }) {
  if (action !== 'musicUrl') return Promise.reject(new Error('action not support'));
  const __subs = __platformSubs[source] || [];
  if (!__subs.length) return Promise.reject(new Error('聚合源不支持的音源: ' + source));
  return new Promise((resolve, reject) => {
    let __settled = false;
    let __failures = 0;
    const __tasks = __subs.map((__s) =>
      Promise.resolve(__s.handler({ action, source, info }))
        .then((url) => ({ name: __s.name, url: String(url) }))
    );
    let __timer = setTimeout(() => {
      if (!__settled) { __settled = true; reject(new Error('聚合取链超时(25s)')); }
    }, 25000);
    for (const __t of __tasks) {
      __t.then((r) => {
        if (!__settled) {
          __settled = true;
          clearTimeout(__timer);
          console.log('[聚合] ' + source + ' ' + (info && info.type) + ' 命中子源: ' + r.name);
          resolve(r.url);
        }
      }).catch(() => {
        __failures++;
        if (__failures >= __tasks.length && !__settled) {
          __settled = true;
          clearTimeout(__timer);
          reject(new Error('聚合取链失败: ' + source + ' 全部 ' + __tasks.length + ' 个子源均失败'));
        }
      });
    }
  });
}
__realLx.on(__EVENT.request, __handleRequest);

// ===== 延迟汇总初始化(等待可能的异步子源) =====
setTimeout(() => {
  __realLx.send(__EVENT.inited, {
    status: true,
    openDevTools: false,
    sources: __mergeSources(),
  });
}, 600);
`

let out = header
for (const s of SUBS) {
  const code = fs.readFileSync(path.join(__dirname, s.file), 'utf8')
  out += `  { name: ${JSON.stringify(s.name)}, version: ${JSON.stringify(s.version)}, note: ${JSON.stringify(s.note)}, code: ${JSON.stringify(code)} },\n`
}
out += footer

const dest = path.join(__dirname, 'lx-aggregate.js')
fs.writeFileSync(dest, out)
console.log('构建完成: ' + dest + ' (' + (out.length / 1024).toFixed(1) + ' KB, 子源 ' + SUBS.length + ' 个)')
