---
name: StarRail Box · Liquid Glass
colors:
  bg: "#F7F8FC"
  bloom-default: ["#A2EFE8", "#70C4FA", "#4E8BFF"]
  surface: "rgba(255, 255, 255, 0.62)"
  surface-2: "rgba(255, 255, 255, 0.38)"
  text: "#1D1D1F"
  muted: "#595960"
  faint: "#6E6E76"
  accent: "#1A73E8"
  accent-bright: "#3291FF"
  line: "rgba(60, 60, 67, 0.10)"
  line-strong: "rgba(60, 60, 67, 0.20)"
  glass-highlight: "rgba(255, 255, 255, 0.92)"
  rarity-5: "#A9741A"
  rarity-4: "#7658B3"
  rarity-3: "#2C7AA6"
  dark-bg: "#090D1A"
  dark-surface: "rgba(22, 28, 52, 0.62)"
  dark-text: "#F5F5F7"
  dark-accent: "#7CBCFF"
typography:
  fontFamily: "Figtree, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, system-ui, sans-serif"
  page-title:
    fontSize: clamp(1.9rem, 1.35rem + 1.8vw, 2.5rem)
    fontWeight: "800"
    lineHeight: "1.14"
    letterSpacing: "-0.04em"
  detail-title:
    fontSize: 1.3rem
    fontWeight: "800"
    letterSpacing: "-0.02em"
  body:
    fontSize: 13.5px
    lineHeight: "1.65"
  meta:
    fontSize: 12px
    fontWeight: "600"
    lineHeight: "1.55"
rounded:
  sm: 12px
  DEFAULT: 20px
  lg: 28px
  pill: 999px
spacing:
  unit: 4px
  page-padding: 28px
  card-gap: 14px
  section-gap: 20px
  side-panel-width: 232px
  side-dash-width: 340px
components:
  glass-card:
    backgroundColor: "rgba(255, 255, 255, 0.62)"
    textColor: "{colors.text}"
    rounded: "{rounded.DEFAULT}"
    padding: 15px
    blur: 24px
  side-panel:
    backgroundColor: "rgba(249, 251, 255, 0.60)"
    textColor: "{colors.text}"
    width: 232px
    blur: 30px
  floating-dock:
    backgroundColor: "rgba(255, 255, 255, 0.60)"
    height: 58px
    rounded: 30px
    blur: 26px
  segmented-control:
    backgroundColor: "rgba(255, 255, 255, 0.58)"
    activeBackground: "linear-gradient(180deg, #FFFFFF 0%, #F6F8FC 100%)"
    rounded: "{rounded.pill}"
  primary-button:
    background: "linear-gradient(180deg, #3D9BFF 0%, #1A73E8 55%, #0F65D8 100%)"
    textColor: "#FFFFFF"
    rounded: 999px
---

## Brand & Style

星穹铁道粉丝图鉴。v3.5 起表面语言采用 **iOS Liquid Glass + Atmospheric Glass**，v3.6 加入 **Air Bloom** 空气感色谱：近白画布上漂浮三层大团柔焦色云（加细颗粒噪点），色彩取 10 组晨光色谱；v3.7 落地 `ios_liquid_glass_ui_motion` 的液态玻璃开关（按压滑块 30→36px 拉长）与氛围浓度透镜滑杆（按下膨胀到 64×46px，带折射层与高光）；所有面板、卡片、工具栏和弹窗都是半透明磨砂玻璃，用顶部内高光、细白边与柔和投影表达折射层次。布局保持 Voidborn 的克制工具感：左侧图鉴导航、右侧数据速览、底部快捷坞，不把图鉴站做成营销落地页。

## Colors

- 画布 `#F7F8FC`；玻璃表面 `rgba(255,255,255,0.62)`，深色主题 `rgba(22,28,52,0.62)`。
- Air Bloom 默认三色 `#A2EFE8` / `#70C4FA` / `#4E8BFF`，运行时由 `data-bloom` 切换 10 组色谱，并联动 `--accent`；色云用 `filter: blur(64px)` + 低透明度叠加，深色模式压到 0.34。
- 主色晴空蓝 `#1A73E8`（保证白字/文字对比度），`#3291FF` 只做背景光晕与渐变高光。
- 正文 `#1D1D1F`，次要 `#595960`，弱提示 `#6E6E76`（均满足 WCAG AA）。
- 星级：5★ `#A9741A`、4★ `#7658B3`、3★ `#2C7AA6`。
- 颜色混合统一用 `color-mix(in oklab, ...)`；背景光晕使用低透明度的蓝、紫、粉、青。

## Typography

- 只用一套字体：Figtree + 中文系统黑体；数字使用 `tabular-nums`。
- 页头标题 800 字重、`-0.04em` 字距；详情标题 20.8px / 800。
- 正文 13.5px，卡片名 13px / 700，说明 12.5px；不使用全大写微标签。

## Layout & Spacing

- 主内容 `max-width: 1120px`；≥1000px 左栏 232px；≥1680px 右栏 340px。
- ≥1200px 网格 + 366px 详情栏并排；<1200px 详情变底部玻璃弹层，可下拉关闭。
- 卡片网格 `repeat(auto-fill, minmax(116px, 1fr))`，间距 14px（手机 10px）。
- 底部坞是居中悬浮胶囊，宽 `min(calc(100vw - 20px), 420px)`，不贴满屏。

## Elevation & Depth

- 玻璃卡：`backdrop-filter: blur(24px) saturate(175%)`，白边 `1px solid rgba(255,255,255,.92)`，内阴影顶部高光 + 底部暗线 + 双层外投影。
- 侧栏：`blur(30px) saturate(185%)`；底部坞：`blur(26px) saturate(190%)`，阴影更深以浮在内容上方。
- 弹窗：`blur(32px) saturate(185%)`，大范围柔和投影 `0 24px 70px rgba(15,30,70,.28)`。
- 深色主题用低透明度白色做高光，不使用纯黑硬阴影。

## Shapes

- 卡片 / 详情栏 20px，工具栏 22px，弹窗 28px，底部坞 30px，所有胶囊控件 999px。
- 头像与图标 88px、24px 连续圆角，带轻微外投影。
- 线性图标 1.8px 描边、圆头圆角。

## Motion & Micro-interaction

- `js/motion.js` 的 RK4 弹簧负责卡片、导航、按钮的悬停视差与按压回弹；分段控件用滑动胶囊。
- 控件反馈 140–240ms，缓动 `cubic-bezier(0.22, 1, 0.36, 1)`，只过渡明确列出的属性。
- 弹窗使用 `@starting-style`、`overlay` 与 `transition-behavior: allow-discrete` 做顶层进出场；不支持时立即开关。
- `prefers-reduced-motion: reduce` 时关闭弹簧位移，弹窗只保留 100ms 淡入淡出。

## Voice & Content Strategy

- 中文工具口吻：数据事实直接写全，如「共 97 名角色 · 174 张光锥 · 64 套遗器 · 数据版本 4.8.0」。
- 标题用名词短语，按钮用动词；不写营销口号、不造数值。

## Components

- 侧栏项选中：淡蓝渐变底 + 内白高光 + 蓝色计数徽标；悬停是浅白玻璃。
- 卡片选中：蓝色描边 + 3px 淡蓝外环 + 顶部内高光；整卡可点。
- 搜索框：胶囊玻璃输入，聚焦时 4px 蓝色光晕；清空按钮弹性缩放。
- 分段筛选：40px 高玻璃胶囊槽，白色渐变滑块，按钮仅随选中变色。
- 信息条：蓝色 30% 描边 + 上下渐变淡蓝玻璃底。
- 底部坞选中项：图标背后出现淡蓝小胶囊底。

## Do's and Don'ts

- Do 保持玻璃表面背后有可见的柔和色光，让模糊和高光有意义。
- Do 用晴空蓝表达选中、焦点与主操作；不要大面积铺纯蓝。
- Do 保留 44px 左右的主要点击热区和足够的文字对比度。
- Don't 使用第三方 UI 框架、`transition: all` 或 `in srgb` 混色。
- Don't 在内容区堆叠嵌套卡片或装饰性胶囊标签。