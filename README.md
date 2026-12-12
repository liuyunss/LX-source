<div align="center">

# 🎵 LX-source

**洛雪音乐自定义音源集合 · 每个源均经「真实取链 + 音频下载」双重验证**

[![源检测](https://github.com/liuyunss/LX-source/actions/workflows/check-sources.yml/badge.svg)](https://github.com/liuyunss/LX-source/actions/workflows/check-sources.yml)
[![可用音源](https://img.shields.io/badge/实测可用音源-6_个+1_聚合-brightgreen)](#-可用音源已实测)
[![最后复测](https://img.shields.io/badge/最后全量复测-2026.12.12-blue)](#%EF%B8%8F-实测矩阵)
[![用途](https://img.shields.io/badge/用途-仅供学习交流-orange)](#%EF%B8%8F-免责声明)

[桌面版下载](https://github.com/lyswhut/lx-music-desktop) · [手机版下载](https://github.com/lyswhut/lx-music-mobile) · [反馈失效](https://github.com/liuyunss/LX-source/issues/new/choose)

</div>

---

## 📑 目录

- [🚀 快速开始](#-快速开始)
- [🎵 可用音源（已实测）](#-可用音源已实测)
- [🗺️ 实测矩阵](#%EF%B8%8F-实测矩阵)
- [🚀 镜像加速（拉不到时换域名）](#-镜像加速拉不到时换域名)
- [🌐 第三方推荐源](#-第三方推荐源)
- [🔧 使用方法](#-使用方法)
- [🧹 失效源清理记录](#-失效源清理记录)
- [⚠️ 免责声明](#%EF%B8%8F-免责声明)

---

## 🚀 快速开始

1. 打开洛雪音乐 → **设置** → **自定义源管理** → **在线导入**
2. 复制下面的链接，粘贴导入（点代码块右上角的 📋 复制按钮）
3. 回到「音乐源」勾选启用即可

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/fish-music.js
```

> 拉不到就换用各源的「备用链接」，或按 [镜像加速](#-镜像加速拉不到时换域名) 换个域名。

---

## 🎵 可用音源（已实测）

### ⭐ LX-Aggregate 聚合源（推荐首选）

| | |
|---|---|
| 平台支持 | 网易 / QQ / 酷狗 / 酷我 / 咪咕（五平台） |
| 实测结果 | 网易 ✅ QQ ✅ 酷狗 ✅（三平台真音频验证，平均响应 300ms） |
| 组成 | 四源合一：fish（五平台）+ 星尘（多路竞速）+ 轻量（酷狗官方 CDN）+ K×H（网易高音质） |
| 特性 | 同平台**并发竞速**，任一子源成功即返回；子源加载失败自动跳过；适合「一个链接解决全部平台」 |

**主链接**：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/lx-aggregate.js
```

**备用链接**：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/lx-aggregate.js
```

> 单文件约 790KB（内嵌四个子源），导入略慢属正常。构建脚本见 [build-aggregate.js](build-aggregate.js)，子源全部经过真实取链 + 音频下载双重验证后才内嵌。

### Fish 源 🐟（全能首选）

| | |
|---|---|
| 平台支持 | 酷我 / 酷狗 / QQ / 网易 / 咪咕 |
| 实测结果 | 网易 ✅ QQ ✅ 酷狗 ✅（均下载到真实音频，QQ 返回官方 CDN 直链） |
| 来源 | [pdone/lx-music-source](https://github.com/pdone/lx-music-source) |

**主链接**（jsDelivr gcore，实测中国大陆直连可用）：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/fish-music.js
```

**备用链接**（GitHub 反向代理）：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/fish-music.js
```

### 星尘源 ✨（多路竞速）

| | |
|---|---|
| 平台支持 | 网易 / QQ / 酷狗 / 酷我 / 咪咕 |
| 实测结果 | 网易 320k ✅ QQ 官方 MP3 ✅ 酷狗 ✅ |
| 特性 | 星尘自研调度内核：多接口并发竞速、自动降级、体积防伪校验 |

**主链接**：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/xingchen.js
```

**备用链接**：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/xingchen.js
```

### K×H 源 🎯（网易高音质）

| | |
|---|---|
| 平台支持 | 网易 / QQ / 酷我 / 酷狗 / 咪咕 |
| 实测结果 | 网易 ✅（真音频，竞速 7 个 API 约 220ms）；QQ 通道上游大面积失效（以网易为主力） |
| 特性 | 多 API 并行竞速；支持 hires / master / atmos 等高音质；网易走「搜免费可播版本」策略（个别歌曲可能返回翻唱/平替版本）；酷狗高音质需自配 apikey |

**主链接**：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/kh.js
```

**备用链接**：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/kh.js
```

### Dialen 源 🔄（每日自动更新）

| | |
|---|---|
| 平台支持 | 酷我 / 酷狗 / QQ / 网易 / 咪咕 |
| 实测结果 | 网易 ✅（真音频验证通过） |
| 来源 | [dialen2/lx-music-source](https://github.com/dialen2/lx-music-source)，每天自动复测全部线路并更新 |
| 特性 | 每条播放链接交付前先验真（状态/类型/大小对时长），拒绝占位与试听片段 |

**主链接**：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/dialen.js
```

**备用链接**（想每天拿到最新版，推荐直接用上游仓库）：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/dialen2/lx-music-source/main/lx-source.js
```

### 轻量源 🪶（酷狗专用）

| | |
|---|---|
| 平台支持 | QQ / 网易 / 酷狗 / 酷我（四平台并发） |
| 实测结果 | **仅酷狗 ✅**（酷狗官方 CDN 直链）；QQ / 网易上游大面积失效 |
| 特性 | 多线路并发取链、音频头校验择优、超时取消与冷却 |

**主链接**：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/qingliang.js
```

**备用链接**：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/qingliang.js
```

### 六音源 🎻（自包含多平台）

| | |
|---|---|
| 平台支持 | 网易 / QQ / 酷狗 / 酷我 / 咪咕 |
| 实测结果 | ⚙️ **无法自动化验证**：脚本内置客户端环境校验，在模拟环境会静默退出（反模拟保护）；以实际使用为准，用户实测可用 |
| 特性 | 自包含直连各平台接口；如失效请前往 www.sixyin.com 下载最新版本 |

**主链接**：

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/sixyin-v1.2.1.js
```

**备用链接**：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/sixyin-v1.2.1.js
```

---

## 🗺️ 实测矩阵

> 测试条件：模拟 LX Music 播放器环境执行源脚本，用周杰伦《晴天》在各平台真实取链并下载验证音频。
> ✅ = 取链且下载到真实音频　⚠️ = 未验证（未能获取该平台测试曲 ID）　❌ = 取链失败

| 源 | 网易 | QQ | 酷狗 | 酷我 | 咪咕 |
|---|:---:|:---:|:---:|:---:|:---:|
| `lx-aggregate.js`（聚合） | ✅ | ✅ | ✅ | ⚠️ | ⚠️ |
| `fish-music.js` | ✅ | ✅ | ✅ | ⚠️ | ⚠️ |
| `xingchen.js` | ✅ | ✅ | ✅ | ⚠️ | ⚠️ |
| `kh.js` | ✅ | ❌ | ⚠️ | ⚠️ | ⚠️ |
| `dialen.js` | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ |
| `qingliang.js` | ❌ | ❌ | ✅ | ⚠️ | ⚠️ |
| `sixyin-v1.2.1.js` | ⚙️ | ⚙️ | ⚙️ | ⚙️ | ⚙️ |

<details>
<summary>📌 为什么很多源「看起来能用」实际是坏的？</summary>

音源脚本分两层：**取链**（脚本返回一个播放 URL）和**下载**（播放器请求该 URL 拿音频）。不少源取链正常，但返回的链接实际 404/403/521 或域名已死——导入成功、播放必败（「假活」）。本仓库的收录标准和每日 Actions 检测都以「下载到真实音频」为准。

另有少数源（如六音）内置客户端环境校验（反模拟保护），自动化检测对它们不适用，只能以实际使用为准——表格中以 ⚙️ 标注。

</details>

---

## 🚀 镜像加速（拉不到时换域名）

所有源文件路径固定，只是域名不同：把任意链接中的**域名部分**换成下表前缀即可。

例如把

```text
https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/fish-music.js
```

中的 `gcore.jsdelivr.net` 换成 `testingcf.jsdelivr.net`，即得备用地址。

| 前缀 | 实测状态（中国大陆直连） |
|---|---|
| `https://gcore.jsdelivr.net/gh/liuyunss/LX-source@master/` | ✅ 可用（首选） |
| `https://testingcf.jsdelivr.net/gh/liuyunss/LX-source@master/` | ✅ 可用 |
| `https://gh-proxy.com/https://raw.githubusercontent.com/liuyunss/LX-source/master/` | ✅ 可用 |
| `https://ghproxy.net/https://raw.githubusercontent.com/liuyunss/LX-source/master/` | ✅ 可用 |
| `https://gh-proxy.org/https://raw.githubusercontent.com/liuyunss/LX-source/master/` | ✅ 可用 |
| `https://fastly.jsdelivr.net/gh/liuyunss/LX-source@master/` | ⚠️ 时好时坏，部分地区 301 后失败 |
| `https://cdn.jsdelivr.net/gh/liuyunss/LX-source@master/` | ❌ 大部分地区已污染 |
| `https://raw.githubusercontent.com/liuyunss/LX-source/master/` | ⚠️ 需可直连 GitHub 的网络 |

---

## 🌐 第三方推荐源

### 落雪云更新源 ☁️（推荐，一次导入永久自动更新）

> 来自 [moxi5445/lx-music-cloud](https://github.com/moxi5445/lx-music-cloud)。每天自动巡检构建：启动时云端拉取「当日实测可用」成员源，后端失效自动换源，**无需重新导入**。多通道回退（GitHub raw → jsDelivr → gh-proxy）。

```text
https://gh-proxy.com/https://raw.githubusercontent.com/moxi5445/lx-music-cloud/main/lx-cloud.js
```

```text
https://raw.githubusercontent.com/moxi5445/lx-music-cloud/main/lx-cloud.js
```

### pdone/lx-music-source（主仓库）

> [pdone/lx-music-source](https://github.com/pdone/lx-music-source)（⭐12.9k+）每日自动探测上游可用性。目录若有调整，以其 README 为准。

| 源 | GitHub 直链 | 加速链接 |
|---|---|---|
| ChangQing | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/changqing/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/changqing/latest.js) |
| FeiChangDao | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/feichangdao/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/feichangdao/latest.js) |
| Fish | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/fish/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/fish/latest.js) |
| Flower | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/flower/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/flower/latest.js) |
| Grass | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/grass/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/grass/latest.js) |
| HuanYin | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/huanyin/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/huanyin/latest.js) |
| Huibq | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/huibq/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/huibq/latest.js) |
| HYW | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/hyw/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/hyw/latest.js) |
| JieXiang | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/jiexiang/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/jiexiang/latest.js) |
| Qdy | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/qdy/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/qdy/latest.js) |
| QingLiang | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/qingliang/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/qingliang/latest.js) |
| SuYin | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/suyin/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/suyin/latest.js) |
| XingHai | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/xinghai/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/xinghai/latest.js) |
| XingLan | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/xinglan/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/xinglan/latest.js) |
| YuNingXi | [latest.js](https://raw.githubusercontent.com/pdone/lx-music-source/main/yuningxi/latest.js) | [加速](https://gh-proxy.org/raw.githubusercontent.com/pdone/lx-music-source/main/yuningxi/latest.js) |

---

## 🔧 使用方法

```
洛雪音乐
  └─ 设置
      └─ 自定义源管理
          └─ 在线导入 → 粘贴上方链接 → 确认
  └─ 音乐源 → 勾选启用的平台
```

---

## 🧹 失效源清理记录

<details>
<summary><b>2026-12-12 全量复测详情（点击展开）</b></summary>

复测方式：模拟 LX Music 播放器环境执行源脚本，真实取链 + 音频下载双重验证。失效分三类：

**一、整源死亡（已删除，与平台无关）**——后端域名/服务器已不存在，五平台全灭：

| 已删除源 | 失效原因 |
|---|---|
| sixyin v1.2.0 | 旧版冗余（保留更新的 v1.2.1；注意其内置环境校验，自动化检测不适用） |
| ikun-source-HK.js | 后端域名 DNS 已不存在 |
| nya.js | 后端服务器拒绝连接 |
| lx-music.js | 后端接口 404 |
| yyxzq.js | 后端无响应 |
| yc.js / yh.js | 后端域名 DNS 已不存在 |
| jh.js | 聚合接口返回空 |

**二、「假活」源（未收录）**——脚本取链正常返回 URL，但链接实际无法下载（404/403/521/域名死亡），导入成功、播放必失败：changqing、qdy（潜道云）、音乐下载器 v6、huanyin 等。

**三、部分平台失效（按实测矩阵收录）**——如轻量源仅酷狗可用；K×H 仅网易可用；西瓜聚合、星海等聚合源的上游大面积失效。

**四、上游新版排查结论（2026-12-12）**——对各旧源的上游逐一排查新版：sixyin v1.2.1 即终版（官网已无 DNS 记录，但脚本在 LX 环境仍可用，已恢复收录）；ikun（api.ikunshare.com / lxsongapi.ikunshare.link）、sukimon（api.v2.sukimon.me）、tempmusics（*.tempmusics.tk）上游项目均确认死亡无新版；88.lxmusic.中国 服务器在线但取歌路由已下线。

</details>

---

## ⚠️ 免责声明

本仓库资源均来源于网络，仅供学习交流使用，请于下载后 24 小时内删除。
