# starrail-box

崩坏：星穹铁道静态图鉴站，数据来自 [Mar-7th/StarRailRes](https://github.com/Mar-7th/StarRailRes)。
纯原生 HTML/CSS/JS，无构建框架，`file://` 直接打开即可使用。

包含三个分页（顶部 Tab 切换）：

- **角色**：95 名，按命途 / 属性 / 星级筛选，搜索支持外号；详情含技能、额外能力、属性加成与星魂。
- **光锥**：172 张，按命途 / 星级筛选，详情为叠影 1 阶技能效果。
- **遗器**：64 套，按套装名或部件名搜索，详情含 2/4 件套效果与 4 个部件。

## 使用

先构建，再直接打开 `dist/index.html`（见下）。`dist/` 为构建产物，已加入 .gitignore，不随仓库提交。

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
- 生成内联数据 `dist/data.js`（避免本地打开时 fetch 跨域）。

## 目录

```
starrail-box/
├── build.py        # 数据构建脚本
├── index.html      # 页面源码（构建时拷入 dist）
├── font.css        # Figtree 字体（Taste Skill，OFL 许可）
├── OFL.txt
└── dist/           # 构建产物，可直接打包部署
    ├── index.html
    ├── data.js
    └── assets/
```

## 后续可扩展

- 材料页；
- 玩家面板：接入 MiHoMo API；
- 抽卡记录：接入 UIGF 字典。

## 版权

游戏数据与图片素材版权归米哈游所有，本项目仅用于非商用粉丝查询与学习。
