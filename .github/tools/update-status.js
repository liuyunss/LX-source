#!/usr/bin/env node
/**
 * 源状态检测 + README 状态表更新
 * 对仓库根目录所有音源脚本执行 wy/tx/kg 三平台真实取链检测，
 * 将结果写入 README.md 的 SOURCE_STATUS 标记区。
 * 用法: node .github/tools/update-status.js  (在仓库根目录或任意位置执行)
 */
const { spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..', '..')
const HARNESS = path.join(__dirname, 'lx-harness.js')
const README = path.join(ROOT, 'README.md')
const PLATFORMS = [
  { key: 'wy', label: '网易' },
  { key: 'tx', label: 'QQ' },
  { key: 'kg', label: '酷狗' },
]
// 非音源或无法自动化检测的文件: 显示固定标记并跳过取链
const SKIP = {
  'sixyin-v1.2.1.js': { mark: '⚙️', note: '反模拟保护，自动化检测不适用' },
  'build-aggregate.js': null, // 构建脚本，不进表
}

function beijingNow() {
  const d = new Date(Date.now() + 8 * 3600 * 1000)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} 北京时间`
}

function runHarness(file, platform) {
  const r = spawnSync('node', [HARNESS, file, platform, '128k'], {
    cwd: ROOT,
    timeout: 100000,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const out = (r.stdout || '') + (r.stderr || '')
  return /RESULT: OK/.test(out) ? '✅' : '❌'
}

const files = fs
  .readdirSync(ROOT)
  .filter((f) => f.endsWith('.js') && !(f in SKIP))
  .sort()

const rows = []
let failedCount = 0
for (const f of files) {
  const cells = PLATFORMS.map((p) => runHarness(f, p.key))
  const ok = cells.filter((c) => c === '✅').length
  if (ok === 0) failedCount++
  rows.push(`| \`${f}\` | ${cells.join(' | ')} | ${ok > 0 ? '✅ 可用' : '❌ 失效'} |`)
  console.log(`${f}: ${cells.join(' ')} (${ok}/${PLATFORMS.length})`)
}
for (const [f, info] of Object.entries(SKIP)) {
  if (!info) continue
  rows.push(`| \`${f}\` | ${info.mark} | ${info.mark} | ${info.mark} | ⚙️ ${info.note} |`)
  console.log(`${f}: skipped (${info.note})`)
}

const table = [
  `> 每日自动检测（模拟 LX Music 环境真实取链，网易云/QQ/酷狗三平台），由 GitHub Actions 更新。`,
  ``,
  `| 源 | 网易 | QQ | 酷狗 | 状态 |`,
  `|---|:---:|:---:|:---:|---|`,
  ...rows,
  ``,
  `_最近检测：${beijingNow()}_`,
].join('\n')

const START = '<!-- SOURCE_STATUS:START -->'
const END = '<!-- SOURCE_STATUS:END -->'
let md = fs.readFileSync(README, 'utf8')
if (!md.includes(START)) {
  console.error('README 中未找到 SOURCE_STATUS 标记区')
  process.exit(2)
}
md = md.replace(new RegExp(START + '[\\s\\S]*?' + END), START + '\n' + table + '\n' + END)
fs.writeFileSync(README, md)

console.log('README 状态表已更新，失败源数量: ' + failedCount)
fs.writeFileSync(process.env.GITHUB_OUTPUT || '/dev/null', 'has_issue=' + (failedCount > 0 ? 'true' : 'false') + '\n')
