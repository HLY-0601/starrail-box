# starrail-box

崩坏：星穹铁道静态粉丝图鉴站，数据来自 [Mar-7th/StarRailRes](https://github.com/Mar-7th/StarRailRes)。4.8 时上游尚未更新，新增角色与光锥合并自 [dvaJi/hsr-data](https://github.com/dvaJi/hsr-data)，并用 [DimbreathBot/TurnBasedGameData](https://github.com/DimbreathBot/TurnBasedGameData) 的 4.8 原始表校对，图标取自 BWIKI。
纯原生 HTML/CSS/JS，无构建框架。v3 起按「光遇站 shiguang-box」的模式加上了 PWA 离线、哈希路由深链、换装面板和更新记录；v3.1 起加入参考 ios_liquid_glass_ui_motion 的液态玻璃弹簧动效；v3.2 补上 4.8 联动数据；v3.3 按 4.8 官方解包表校对角色技能与数值。

包含三个分页：

- **角色**：97 名，按命途 / 属性 / 星级筛选，搜索支持外号；详情含技能、额外能力（行迹）、属性加成与星魂。
- **光锥**：174 张，按命途 / 星级筛选，详情为叠影 1 阶技能效果。
- **遗器**：64 套，按套装名或部件名搜索，详情含 2/4 件套效果与 4 个部件。

## 使用

先构建，再打开 `dist/index.html`（见下）。`dist/` 为构建产物，已加入 .gitignore，不随仓库提交。

- 直接双击 `dist/index.html`（`file://`）可以看全部内容，但没有 Service Worker 离线缓存。
- 想完整体验 PWA（可安装、离线、更新提示），用本地 http 服务打开：

```bash
cd dist && python3 -m http.server 8080
# 浏览器访问 http://localhost:8080/
```

## v3 特性

- **PWA**：`manifest.json` + `service-worker.js` + 应用图标（192/512/apple-touch/favicon）。页面壳预缓存，`assets/` 游戏图标缓存优先、用到才缓存，断网仍可翻已看过的内容。改了壳文件把 `service-worker.js` 里的 `CACHE_VERSION` 加 1，再打开页面会弹「新版本已就绪」提示刷新。
- **哈希路由深链**：
  - `#/characters`、`#/characters/<角色ID>`（例 `#/characters/1003` 姬子）
  - `#/lightcones`、`#/lightcones/<光锥ID>`（例 `#/lightcones/23001` 于夜色中）
  - `#/relics`、`#/relics/<套装ID>`（例 `#/relics/101` 云无留迹的过客）
  - 兼容旧链接 `#chars` / `#cones` / `#relics` / `#<角色ID>`，会自动替换成规范地址。
- **主题换装**（右上角滑杆按钮）：外观（深空 / 浅色 / 跟随系统，默认深空）、6 个主色、卡片质感（描边 / 柔和 / 玻璃）、圆角（小 / 中 / 大）。保存在 localStorage `sr_theme_v1`，首屏绘制前就套用，不闪；多个标签页之间自动同步。
- **更新记录**：页头版本徽标与页脚「更新记录」可打开弹窗查看。
- **手机端详情弹层**：底部抽屉，可点遮罩、点 ×、按 Esc，或按住顶部横条往下拉关闭。
- **4.8 联动数据（v3.2 / v3.3）**：新增艾莲、耀嘉音与两张联动光锥「雨天请勿排班」「闪亮如她」；v3.3 用 DimbreathBot/TurnBasedGameData 的 4.8 原始表校对，补齐「零号连线」等额外技能与强化普攻，能量上限修正为 240。
- **液态玻璃动效（v3.1）**：`js/motion.js` 用 4 阶 Runge-Kutta 弹簧驱动——卡片和按钮悬停有轻微视差、按下回弹；页签下划线和筛选分段是带弹簧的滑动胶囊；三个搜索框有弹性收放的清空按钮。换装选「玻璃」卡片质感会启用磨砂 + 顶部高光 + 背景光晕。系统开了「减少动态效果」时自动退化为静态位置。

## 从数据仓库重新构建

```bash
# 1. 拉取/更新上游数据（与 starrail-box 同级目录）
git -C ../StarRailRes pull

# 2. 生成 dist
python3 build.py
```

也可以指定 StarRailRes 路径：

```bash
python3 build.py /path/to/StarRailRes
```

构建脚本会：

- 提取角色（含技能、星魂、行迹与属性加成）、光锥、遗器套装数据与中文文案；
- 用 `nickname.json` 还原开拓者占位名，并保留外号用于搜索；
- 渲染光锥技能的 `#N[i]` 占位数值（取叠影 1 阶参数）；
- 只拷贝实际引用到的图标到 `dist/assets/`；
- 生成内联数据 `dist/data.js`（避免本地打开时 fetch 跨域）；
- 拷贝页面、样式、脚本、PWA 清单、Service Worker 与图标到 `dist/`。

## 目录

```
starrail-box/
├── build.py            # 数据构建脚本
├── index.html          # 页面外壳（构建时拷入 dist）
├── manifest.json       # PWA 清单
├── service-worker.js   # 离线缓存（改了壳文件记得 bump CACHE_VERSION）
├── css/
│   ├── tokens.css      # 深浅主题与圆角变量
│   └── app.css         # 全站样式（含换装、更新记录、手机弹层）
├── js/
│   ├── changelog.js    # 更新记录数据
│   ├── router.js       # 哈希路由解析/生成
│   ├── theme.js        # 主题换装与跨标签同步
│   ├── app.js          # 视图、筛选、详情、弹层拖拽、SW 注册
│   └── motion.js       # 液态玻璃弹簧动效（按压/视差/滑块/清空按钮）
├── icons/              # 应用图标 192/512/apple-touch/favicon
├── font.css / OFL.txt  # Figtree 字体（Taste Skill，OFL 许可）
└── dist/               # 构建产物，可直接打包部署
    ├── index.html / data.js / manifest.json / service-worker.js
    ├── css/ js/ icons/
    └── assets/
```

## 后续可扩展

- GitHub Pages 线上部署（仓库 Settings → Pages 选 main 分支根目录即可）；
- 材料页；
- 玩家面板：接入 MiHoMo API；
- 抽卡记录：接入 UIGF 字典。

## 版权

游戏数据与图片素材版权归米哈游所有，本项目仅用于非商用粉丝查询与学习。
