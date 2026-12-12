#!/usr/bin/env node
/**
 * LX Music 自定义源真实可用性测试 harness
 * 模拟 globalThis.lx 环境执行源脚本，触发 musicUrl 请求并返回结果。
 * 用法: node lx-harness.js <script.js> [source=wy] [quality=128k]
 * 退出码: 0=取链成功  1=取链失败  2=脚本加载失败  3=超时
 */
const fs = require('fs')
const vm = require('vm')
const crypto = require('crypto')
const http = require('http')
const https = require('https')

const scriptPath = process.argv[2]
const testSource = process.argv[3] || 'wy'
const testQuality = process.argv[4] || '128k'
const code = fs.readFileSync(scriptPath, 'utf8')

const EVENT_NAMES = { request: 'request', inited: 'inited', updateAlert: 'updateAlert' }
let handlers = {}
let initedPayload = null

// 各平台真实歌曲 ID（周杰伦《晴天》），用于真实取链验证
const PLATFORM_IDS = {
  wy: '186016',
  tx: '0039MnYb0qxYhV',
  kg: '48C685F679FFC7CF08B8A8341CA9DB44',
}
const MUSIC_INFO = {
  songmid: PLATFORM_IDS[testSource] || '186016',
  hash: PLATFORM_IDS.kg,
  songId: PLATFORM_IDS[testSource] || '186016',
  musicId: PLATFORM_IDS[testSource] || '186016',
  name: '晴天',
  singer: '周杰伦',
  album: '叶惠美',
  source: testSource,
  interval: 26900,
  meta: {},
}

function makeBody(buf, headers) {
  const ct = String((headers && (headers['content-type'] || headers['Content-Type'])) || '')
  const text = buf ? buf.toString('utf8') : ''
  if (ct.includes('json')) {
    try { return JSON.parse(text) } catch { return text }
  }
  try { const j = JSON.parse(text); if (j && typeof j === 'object') return j } catch {}
  return text
}

function lxRequest(url, options = {}, cb) {
  const doFetch = (u, redirects) => new Promise((resolve, reject) => {
    let parsed
    try { parsed = new URL(u) } catch (e) { return reject(new Error('invalid url: ' + u)) }
    const mod = parsed.protocol === 'http:' ? http : https
    const reqOpts = {
      method: (options.method || 'GET').toUpperCase(),
      headers: Object.assign({}, options.headers || {}),
      timeout: 12000,
    }
    let sendBody
    if (options.body != null) {
      let bodyData = options.body
      if (typeof bodyData !== 'string' && !Buffer.isBuffer(bodyData)) bodyData = JSON.stringify(bodyData)
      if (typeof bodyData === 'string' && !reqOpts.headers['Content-Type'] && !reqOpts.headers['content-type']) {
        reqOpts.headers['Content-Type'] = 'application/json'
      }
      reqOpts.headers['Content-Length'] = Buffer.byteLength(bodyData)
      sendBody = bodyData
    }
    const req = mod.request(parsed, reqOpts, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => {
        const buf = Buffer.concat(chunks)
        const status = res.statusCode || 0
        if (status >= 300 && status < 400 && res.headers.location && redirects < 5) {
          const next = new URL(res.headers.location, u).toString()
          return resolve(doFetch(next, redirects + 1))
        }
        resolve({ statusCode: status, headers: res.headers, body: makeBody(buf, res.headers) })
      })
    })
    req.on('timeout', () => { req.destroy(new Error('timeout ' + u)) })
    req.on('error', reject)
    if (sendBody != null) req.write(sendBody)
    req.end()
  })
  doFetch(url, 0).then((resp) => cb(null, resp)).catch((err) => cb(err))
}

globalThis.lx = {
  EVENT_NAMES,
  request: lxRequest,
  on: (name, handler) => { handlers[name] = handler },
  send: (name, payload) => { if (name === EVENT_NAMES.inited) initedPayload = payload },
  utils: {
    buffer: {
      from: (data, encoding) => Buffer.from(data, encoding),
      bufToString: (buf, encoding) => Buffer.from(buf).toString(encoding),
    },
    crypto: {
      md5: (data) => crypto.createHash('md5').update(typeof data === 'string' ? data : Buffer.from(data)).digest('hex'),
      randomBytes: (len) => crypto.randomBytes(len),
      aesEncrypt: (data, mode, key, iv) => {
        const c = crypto.createCipheriv('aes-128-' + mode, Buffer.from(key), Buffer.from(iv))
        return Buffer.concat([c.update(Buffer.from(data)), c.final()])
      },
      aesDecrypt: (data, mode, key, iv) => {
        const d = crypto.createDecipheriv('aes-128-' + mode, Buffer.from(key), Buffer.from(iv))
        return Buffer.concat([d.update(Buffer.from(data)), d.final()])
      },
      rsaEncrypt: (data, key) => crypto.publicEncrypt({ key, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(data)),
      rsaDecrypt: (data, key) => crypto.privateDecrypt({ key, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(data)),
    },
  },
  env: 'desktop',
  version: '2.4.0',
  currentScriptInfo: (() => {
    const head = code.slice(0, 2000)
    const pick = (k) => { const m = head.match(new RegExp('@' + k + '\\s+(.*)')); return m ? m[1].trim() : '' }
    return {
      name: pick('name') || 'test',
      version: pick('version') || '1.0.0',
      author: pick('author') || '',
      description: pick('description') || '',
      homepage: pick('homepage') || '',
      rawScript: code,
      'source-version': '0.0.0',
    }
  })(),
}

try {
  vm.runInThisContext(code, { filename: scriptPath })
} catch (e) {
  console.log('LOAD_ERROR: ' + e.message)
  process.exit(2)
}

if (!initedPayload && !handlers[EVENT_NAMES.request]) {
  console.log('NO_INIT')
  process.exit(2)
}

const timeout = setTimeout(() => {
  console.log('RESULT: TIMEOUT')
  process.exit(3)
}, 45000)

setTimeout(() => {
  const handler = handlers[EVENT_NAMES.request]
  if (!handler) { console.log('NO_REQUEST_HANDLER'); process.exit(2) }
  let sources = '[]'
  try { sources = Object.keys(initedPayload.sources || {}).join(',') } catch {}
  Promise.resolve(handler({
    action: 'musicUrl',
    source: testSource,
    info: { type: testQuality, musicInfo: MUSIC_INFO },
  }))
    .then((url) => {
      clearTimeout(timeout)
      console.log('SOURCES: ' + sources)
      console.log('RESULT: OK ' + String(url).slice(0, 200))
      process.exit(0)
    })
    .catch((err) => {
      clearTimeout(timeout)
      console.log('SOURCES: ' + sources)
      console.log('RESULT: FAIL ' + (err && err.message ? err.message : String(err)).slice(0, 200))
      process.exit(1)
    })
}, 800)
