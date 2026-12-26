# starrail-box

崩坏：星穹铁道静态粉丝图鉴站，数据来自 [Mar-7th/StarRailRes](https://github.com/Mar-7th/StarRailRes)。4.8 时上游尚未更新，新增角色与光锥合并自 [dvaJi/hsr-data](https://github.com/dvaJi/hsr-data)，并用 [DimbreathBot/TurnBasedGameData](https://github.com/DimbreathBot/TurnBasedGameData) 的 4.8 原始表校对，图标取自 BWIKI。
纯原生 HTML/CSS/JS，无构建框架。v3 起按「光遇站 shiguang-box」的模式加上了 PWA 离线、哈希路由深链、换装面板和更新记录；v3.1 起加入参考 ios_liquid_glass_ui_motion 的液态玻璃弹簧动效；v3.2 补上 4.8 联动数据；v3.3 按 4.8 官方解包表校对角色技能与数值；v3.4 按 Voidborn（光遇站）重做界面壳，默认浅色主题、左侧图鉴导航、右侧数据速览和底部快捷坞；v3.5 按 iOS Liquid Glass 与 Atmospheric Glass 改成玻璃质感界面；v3.6 加入 Air Bloom 空气感色谱与 ⌘K 命令面板；v3.7 把 ios_liquid_glass_ui_motion 的液态玻璃开关与透镜滑杆做进显示设置；v3.8 新增「队伍配对」并改为 GPL-3.0 开源。

包含四个分页：

- **角色**：97 名，按命途 / 属性 / 星级筛选，搜索支持外号；详情含技能、额外能力（行迹）、属性加成与星魂。
- **光锥**：174 张，按命途 / 星级筛选，详情为叠影 1 阶技能效果。
- **遗器**：64 套，按套装名或部件名搜索，详情含 2/4 件套效果与 4 个部件。
- **队伍配对**：8 套 4.8 阵容，按流派筛选，支持搜队伍名 / 角色 / 标签；详情含站位、角色定位、替换建议与操作要点，点角色可跳转角色图鉴。

## 使用

在线访问：<https://hly-0601.github.io/starrail-box/>

本地先构建，再打开 `dist/index.html`（见下）。`dist/` 为构建产物，已加入 .gitignore，不随仓库提交。

- 直接双击 `dist/index.html`（`file://`）可以看全部内容，但没有 Service Worker 离线缓存。
- 想完整体验 PWA（可安装、离线、更新提示），用本地 http 服务打开：

```bash
cd dist && python3 -m http.server 8080
# 浏览器访问 http://localhost:8080/
```

## v3 特性

- **队伍配对（v3.8）**：新增 `teams.json` 数据源与 `#/teams/<配队ID>` 路由，收录 8 套 4.8 配队（流萤超击破、艾莲终结技连携、银狼LV.999 欢愉、黄泉负面双核、不死途追击、Archer 战技连射、姬子•启行追击、遐蝶记忆）。左侧导航、底部快捷坞、右侧速览和命令面板都有入口；配队详情展示梯度、流派、四人站位、替换建议与操作要点，角色行可点击跳转角色图鉴。`build.py` 构建时会校验 `teams.json` 里的角色 ID。
- **Liquid Glass 控件（v3.7）**：`js/glass-controls.js` 落地 ios_liquid_glass_ui_motion 的核心交互——侧栏面板开关（58×34 玻璃开关，按压滑块 30→36px 拉长、轨道随进度混色、悬停视差）；Air Bloom 氛围浓度透镜滑杆（按住时 30→64×46px 膨胀，带折射层/高光/多层阴影，0–100% 实时改 `--bloom-opacity`，支持键盘方向键与 Home/End）；外观与卡片质感改成带弹簧滑块的胶囊分段控件（复用 motion.js 的 SegPill）。
- **Air Bloom 空气感色谱（v3.6）**：白底画布上漂浮三层柔焦色云 + 细颗粒噪点，10 组色谱（Optimus Peach / Glacier Mist / Sakura Silk / Citrus Sun / Wisteria Air / Matcha Dew / Coral Dawn / Honey Champagne / Lagoon Breeze / Rose Quartz）在「显示设置」里一键切换并联动主色，配 Sonner 风格玻璃轻提示；新增 `js/ui.js`，右上角放大镜或 `Ctrl/⌘ K` 打开命令面板，跨角色 / 外号 / 光锥 / 遗器检索，方向键 + 回车直接跳转。
- **Liquid Glass 界面（v3.5）**：浅灰蓝画布 + 冷色光晕，卡片 / 侧栏 / 工具栏 / 弹窗统一为半透明磨砂玻璃 + 内高光；默认浅色 + 晴空蓝 + 玻璃质感，圆角 20px；搜索框、下拉框、分段筛选改为 iOS 胶囊控件；底部快捷坞为悬浮玻璃胶囊；弹窗使用 `@starting-style` + `overlay` 顶层进出场动画，并保留减少动态效果回退。
- **Voidborn 风格界面（v3.4）**：界面壳按 Voidborn 光遇站重做——浅色默认主题，桌面端左侧固定「图鉴导航」（232px）、右侧固定「数据速览」（≥1680px，含 4.8 联动快捷入口），底部固定快捷坞（手机 5 项 / 桌面 3 项居中）；页头大标题随分页切换，白底圆角卡片 + 胶囊分段筛选。左右面板可关闭并记住状态（`sr_side_v1`），面板收起后边缘出现重开按钮。
- **PWA**：`manifest.json` + `service-worker.js` + 应用图标（192/512/apple-touch/favicon）。页面壳预缓存，`assets/` 游戏图标缓存优先、用到才缓存，断网仍可翻已看过的内容。改了壳文件把 `service-worker.js` 里的 `CACHE_VERSION` 加 1，再打开页面会弹「新版本已就绪」提示刷新。
- **哈希路由深链**：
  - `#/characters`、`#/characters/<角色ID>`（例 `#/characters/1003` 姬子）
  - `#/lightcones`、`#/lightcones/<光锥ID>`（例 `#/lightcones/23001` 于夜色中）
  - `#/relics`、`#/relics/<套装ID>`（例 `#/relics/101` 云无留迹的过客）
  - 兼容旧链接 `#chars` / `#cones` / `#relics` / `#<角色ID>`，会自动替换成规范地址。
- **主题换装**（右上角滑杆按钮或导航「显示设置」）：外观（浅色 / 深空 / 跟随系统，默认浅色）、10 组 Air Bloom 氛围（默认 Glacier Mist）、氛围浓度滑杆（默认 58%）、6 个主色（默认晴空蓝）、卡片质感（描边 / 柔和 / 玻璃，默认玻璃）、圆角（小 / 中 / 大）。保存在 localStorage `sr_theme_v2`，首屏绘制前就套用，不闪；多个标签页之间自动同步。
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
├── teams.json          # 4.8 配队数据（8 套阵容、站位、替换建议）
├── LICENSE             # GPL-3.0 许可证全文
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
│   ├── ui.js           # Sonner 风格提示条 + ⌘K 命令面板
│   ├── glass-controls.js # iOS 液态玻璃开关 + 透镜滑杆
│   └── motion.js       # 液态玻璃弹簧动效（按压/视差/滑块/清空按钮）
├── icons/              # 应用图标 192/512/apple-touch/favicon
├── font.css / OFL.txt  # Figtree 字体（Taste Skill，OFL 许可）
└── dist/               # 构建产物，可直接打包部署
    ├── index.html / data.js / manifest.json / service-worker.js
    ├── css/ js/ icons/
    └── assets/
```

## 后续可扩展

- 材料页；
- 玩家面板：接入 MiHoMo API；
- 抽卡记录：接入 UIGF 字典。

## 许可证与素材声明

- 本项目源代码采用 **GNU General Public License v3.0（GPL-3.0-only）**，见 [LICENSE](LICENSE)。
- 游戏数据与图片素材版权归米哈游所有，不适用上述代码许可证；本项目仅用于非商用粉丝查询与学习。
