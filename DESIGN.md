---
name: StarRail Box · Voidborn Light
colors:
  bg: "#F4F3F8"
  surface: "#FFFFFF"
  surface-2: "#ECECF4"
  text: "#1C1C1E"
  muted: "#6B6B73"
  faint: "#8A8A93"
  accent: "#26428B"
  line: "rgba(60, 60, 67, 0.12)"
  line-strong: "rgba(60, 60, 67, 0.24)"
  rarity-5: "#A8792A"
  rarity-4: "#7D62A8"
  rarity-3: "#3F7EA8"
  dark-bg: "#111528"
  dark-surface: "#1A1F35"
  dark-surface-2: "#242B47"
  dark-text: "#F2F2F7"
  dark-accent: "#7C93E8"
typography:
  fontFamily: "Figtree, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, system-ui, sans-serif"
  page-title:
    fontSize: clamp(1.9rem, 1.35rem + 1.8vw, 2.5rem)
    fontWeight: "800"
    lineHeight: "1.14"
    letterSpacing: "-0.035em"
  detail-title:
    fontSize: 1.3rem
    fontWeight: "800"
    letterSpacing: "-0.02em"
  body:
    fontSize: 13.5px
    lineHeight: "1.65"
  meta:
    fontSize: 11.5px
    fontWeight: "600"
    lineHeight: "1.55"
rounded:
  sm: 10px
  DEFAULT: 15px
  lg: 20px
  pill: 999px
spacing:
  unit: 4px
  page-padding: 28px
  card-gap: 12px
  section-gap: 20px
  side-panel-width: 232px
  side-dash-width: 340px
components:
  page-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.DEFAULT}"
    padding: 14px
  side-panel:
    backgroundColor: "#FCFCFF"
    textColor: "{colors.text}"
    width: 232px
  dock:
    backgroundColor: "rgba(255, 255, 255, 0.78)"
    height: 60px
    blur: 20px
  segmented-control:
    backgroundColor: "{colors.surface-2}"
    activeBackground: "{colors.surface}"
    rounded: "{rounded.pill}"
  primary-button:
    backgroundColor: "{colors.accent}"
    textColor: "#FFFFFF"
    rounded: 10px
---

## Brand & Style

星穹铁道粉丝图鉴，界面壳沿用 Voidborn（光遇站）的克制工具感：浅灰紫画布、白色卡片、群青主色，信息密度高但不拥挤。整体是「资料库 + 仪表盘」，而不是游戏宣传页；所有装饰服务于快速查找角色、光锥与遗器。

## Colors

- 画布 `#F4F3F8`，卡片 `#FFFFFF`，次级填充 `#ECECF4`。
- 主色群青 `#26428B`，只用于选中态、链接、主按钮和焦点描边；淡底用 `--accent-bg`（11% 透明度）。
- 文本 `#1C1C1E`，次要 `#6B6B73`，弱提示 `#8A8A93`。
- 星级颜色：5★ `#A8792A`、4★ `#7D62A8`、3★ `#3F7EA8`。
- 深色主题背景 `#111528`、卡片 `#1A1F35`、主色提亮为 `#7C93E8`。

## Typography

- 全局字体 Figtree + 中文系统黑体；数字用 `tabular-nums`。
- 页头标题使用 800 字重、负字距的大号无衬线（桌面约 40px，手机约 30px）。
- 卡片名 13px / 700，详情标题 20.8px / 800，说明文字 12.5–13.5px。
- 分区小标题 11.5px / 800、全大写、加 0.05em 字距，颜色用 `--faint`。

## Layout & Spacing

- 4px 基准栅格；常用间距 8 / 12 / 16 / 20 / 28px。
- 主内容 `max-width: 1120px`；≥1000px 左侧固定 232px 图鉴导航；≥1680px 右侧固定 340px 数据速览。
- 卡片网格 `repeat(auto-fill, minmax(116px, 1fr))`，间距 12px；≥1200px 时右侧 366px 详情栏与网格并排，否则详情变底部弹层。
- 底部固定快捷坞：手机 5 项等分，桌面收起子项后 3 项居中。

## Elevation & Depth

- 默认「柔和」质感：白卡片 + 0.5px 描边 + 极轻阴影 `0 1px 3px rgba(25,30,55,.06)`。
- 「描边」质感去阴影、加深描边；「玻璃」质感加 22px 背景模糊与顶部内高光。
- 底部坞与弹窗遮罩使用半透明 + 背景模糊；弹窗阴影 `0 16px 50px rgba(15,20,40,.24)`。

## Shapes

- 卡片 / 详情栏圆角默认 15px，小控件 10px，大弹层 20px，筛选分段和徽标用全圆角。
- 头像 84px 方图圆角 18px；光锥与遗器图标 84px 圆角 16px。
- 图标统一 1.8px 描边、圆头圆角。

## Motion & Micro-interaction

- `js/motion.js` 用 4 阶 Runge-Kutta 弹簧驱动卡片悬停视差、按压回弹与分段胶囊滑块。
- 过渡时长 150–240ms；底部弹层 240ms；系统 `prefers-reduced-motion` 时全部退化为静态。
- 分段选中胶囊在按钮下方滑动，绝不改变按钮文字宽度。

## Voice & Content Strategy

- 中文、直接、偏工具说明：「共 97 名角色 · 174 张光锥 · 64 套遗器 · 数据版本 4.8.0」。
- 标题用名词短语（角色图鉴 / 光锥图鉴 / 遗器图鉴），按钮用动词（清空筛选、刷新、显示设置）。
- 不清楚的地方明确写「数据版本」和来源，不编造数值。

## Components

- 侧栏导航项：`aria-selected="true"` 时主色文字 + 11% 主色底 + 主色计数徽标。
- 卡片：整卡可点，选中时主色描边 + 2px 淡主色外环，内部元素不位移。
- 筛选分段：灰色胶囊底，选中项白色胶囊 + 轻阴影；提供 `aria-pressed`。
- 搜索框：清空按钮弹性缩放出现；三个列表统一。
- 信息条：主色 58% 描边 + 4% 主色底，可关闭。
- 显示设置弹窗：外观 / 主色 / 卡片质感 / 圆角四组；主色以圆点色板呈现。

## Do's and Don'ts

- Do 保持浅色为默认，深色是可选主题。
- Do 用群青表达选中和焦点，不要用它做大面积装饰。
- Do 保留 116px 的最小卡片宽度与 44px 以上的点击热区。
- Don't 引入外部 UI 框架或重构建链；保持纯原生 HTML/CSS/JS。
- Don't 在导航切换时重排页头高度；页头标题始终占一行。
