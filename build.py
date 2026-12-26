#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
starrail-box 数据构建脚本
从本地 StarRailRes 仓库提取图鉴数据，生成 dist/ 静态站点。

用法：
    python3 build.py [StarRailRes 路径]

默认数据源：脚本上级目录的 StarRailRes
输出：./dist（index.html + data.js + assets/）
"""
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SRC = os.path.normpath(os.path.join(ROOT, "..", "StarRailRes"))
LANG = "cn"

# 详情页展示的技能类型与顺序
SKILL_ORDER = ["普攻", "战技", "终结技", "天赋", "秘技"]
# 遗器部位顺序
PIECE_ORDER = ["HEAD", "HAND", "BODY", "FOOT"]


def load_json(src: str, *parts: str):
    with open(os.path.join(src, "index_new", LANG, *parts), encoding="utf-8") as f:
        return json.load(f)


def clean_text(s: str) -> str:
    if not s:
        return ""
    # 去掉富文本颜色标签 <color=...>...</color>
    s = re.sub(r"</?color[^>]*>", "", s)
    # 去掉数值占位 #1[i]% 这类标记，保留可读文字
    s = re.sub(r"#\d+\[[^\]]*\](%?)", r"\1", s)
    s = re.sub(r"#\d+", "", s)
    return s.strip()


def render_desc(desc: str, params) -> str:
    """把 #1[i]% / #2[f1]% 占位换成实际数值（取叠影 1 阶的参数）。"""
    if not desc:
        return ""

    def repl(m):
        idx = int(m.group(1)) - 1
        spec = m.group(2)
        if idx < 0 or idx >= len(params):
            return "?"
        v = params[idx]
        after = m.string[m.end():m.end() + 1]
        if after == "%":
            pct = v * 100
            if spec == "i":
                return str(int(round(pct)))
            digits = int(spec[1:])
            return f"{pct:.{digits}f}"
        if abs(v - round(v)) < 1e-9:
            return str(int(round(v)))
        return f"{v:.4f}".rstrip("0").rstrip(".")

    return re.sub(r"#(\d+)\[(i|f\d+)\]", repl, desc).strip()


def git_version(src: str) -> str:
    try:
        msg = subprocess.check_output(
            ["git", "-C", src, "log", "-1", "--format=%s"],
            stderr=subprocess.DEVNULL, text=True, timeout=10,
        ).strip()
        m = re.search(r"version\s+([0-9.]+)", msg, re.I)
        if m:
            return m.group(1)
    except Exception:
        pass
    return "unknown"


def main():
    src = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SRC)
    if not os.path.isdir(os.path.join(src, "index_new")):
        sys.exit(f"找不到 StarRailRes 数据目录：{src}")

    dist = os.path.join(ROOT, "dist")
    assets_dst = os.path.join(dist, "assets")
    if os.path.isdir(dist):
        shutil.rmtree(dist)
    os.makedirs(assets_dst, exist_ok=True)

    characters = load_json(src, "characters.json")
    skills = load_json(src, "character_skills.json")
    ranks_all = load_json(src, "character_ranks.json")
    skill_trees = load_json(src, "character_skill_trees.json")
    properties = load_json(src, "properties.json")
    light_cones = load_json(src, "light_cones.json")
    lc_ranks = load_json(src, "light_cone_ranks.json")
    relic_sets = load_json(src, "relic_sets.json")
    relics = load_json(src, "relics.json")
    paths = load_json(src, "paths.json")
    elements = load_json(src, "elements.json")
    try:
        nicknames = load_json(src, "nickname.json").get("characters", {})
    except FileNotFoundError:
        nicknames = {}

    used_assets: set[str] = set()

    def use(rel: str | None) -> str:
        """登记一个需要拷贝的仓库内资源，返回站点内相对路径。"""
        if not rel:
            return ""
        rel = rel.replace("\\", "/")
        if os.path.exists(os.path.join(src, rel)):
            used_assets.add(rel)
            return "assets/" + rel
        return ""

    path_map = {}
    for pid, p in paths.items():
        path_map[pid] = {"name": p.get("name", pid), "icon": use(p.get("icon"))}

    element_map = {}
    for eid, e in elements.items():
        element_map[eid] = {
            "name": e.get("name", eid),
            "color": e.get("color", "#FFFFFF"),
            "icon": use(e.get("icon")),
        }

    # ===== 角色 =====
    out_chars = []
    skipped_placeholder = 0
    # 星级降序、同星级按 ID
    for cid, c in sorted(
        characters.items(),
        key=lambda kv: (-int(kv[1].get("rarity", 0)), kv[0]),
    ):
        name = c.get("name", cid)
        aliases = []
        if "NICKNAME" in name:
            # 开拓者分性别/命途的占位名，用 nickname 字典还原
            candidates = [
                n for n in nicknames.get(cid, []) if "NICKNAME" not in n
            ]
            if not candidates:
                skipped_placeholder += 1
                continue
            name = candidates[0]
            aliases = candidates[1:]
        else:
            aliases = [
                n for n in nicknames.get(cid, [])
                if n != name and "NICKNAME" not in n
            ]

        char_skills = []
        picked = []
        seen_skill = set()
        for sid in c.get("skills", []):
            s = skills.get(sid)
            if not s:
                continue
            t = s.get("type_text") or ""
            desc = s.get("simple_desc") or s.get("desc") or ""
            sig = (t, s.get("name", ""))
            if t in SKILL_ORDER and desc.strip() and s.get("name", "") not in ("取消",) and sig not in seen_skill:
                seen_skill.add(sig)
                picked.append((SKILL_ORDER.index(t), s))
        # 兜底：新类型（忆灵技等）按原顺序补到 4 个
        if len(picked) < 4:
            for sid in c.get("skills", []):
                s = skills.get(sid)
                if not s:
                    continue
                t = s.get("type_text") or ""
                desc = s.get("simple_desc") or s.get("desc") or ""
                sig = (t, s.get("name", ""))
                if t and desc.strip() and sig not in seen_skill:
                    seen_skill.add(sig)
                    picked.append((len(SKILL_ORDER), s))
                if len(picked) >= 4:
                    break
        picked.sort(key=lambda x: x[0])

        for _, s in picked:
            char_skills.append({
                "type": s.get("type_text", ""),
                "name": s.get("name", ""),
                "desc": clean_text(s.get("simple_desc") or s.get("desc", "")),
                "icon": use(s.get("icon")),
            })

        char_ranks = []
        for rid in c.get("ranks", []):
            rr = ranks_all.get(rid)
            if not rr:
                continue
            char_ranks.append({
                "rank": rr.get("rank", 0),
                "name": rr.get("name", ""),
                "desc": clean_text(rr.get("desc", "")),
                "icon": use(rr.get("icon")),
            })
        char_ranks.sort(key=lambda x: x["rank"])

        # ===== 行迹：额外能力（有 desc）+ 属性加成（小节点 properties） =====
        # 部分老角色（如卡芙卡、瓦尔特）有一套加强后的行迹，anchor 会从 Point06 重新开始；
        # 额外能力全部展示，属性加成只取第一套并合并同类项，避免重复计算。
        char_traces = []
        bonus_nodes = []
        in_first_block = True
        for tid in c.get("skill_trees", []):
            t = skill_trees.get(tid)
            if not t:
                continue
            if t.get("anchor") == "Point06" and (char_traces or bonus_nodes):
                in_first_block = False
            if t.get("desc"):
                params = (t.get("params") or [[]])[0]
                char_traces.append({
                    "name": t.get("name", ""),
                    "desc": render_desc(t.get("desc", ""), params),
                    "icon": use(t.get("icon")),
                })
                continue
            if not in_first_block:
                continue
            lv = t.get("levels") or []
            if lv:
                for p in lv[-1].get("properties") or []:
                    bonus_nodes.append((p.get("type", ""), p.get("value", 0), t.get("icon")))

        char_bonus = []
        bonus_index = {}
        for ptype, v, icon in bonus_nodes:
            if ptype not in bonus_index:
                meta = properties.get(ptype, {})
                bonus_index[ptype] = {
                    "name": meta.get("name", ptype),
                    "total": 0.0,
                    "percent": bool(meta.get("percent")),
                    "icon": use(icon or meta.get("icon")),
                }
                char_bonus.append(bonus_index[ptype])
            bonus_index[ptype]["total"] += v
        for b in char_bonus:
            v = b.pop("total")
            if b.pop("percent"):
                b["value"] = f"{v * 100:.1f}".rstrip("0").rstrip(".") + "%"
            elif abs(v - round(v)) < 1e-9:
                b["value"] = str(int(round(v)))
            else:
                b["value"] = f"{v:.1f}".rstrip("0").rstrip(".")

        out_chars.append({
            "id": cid,
            "name": name,
            "aliases": aliases,
            "rarity": c.get("rarity", 0),
            "path": c.get("path", ""),
            "element": c.get("element", ""),
            "icon": use(c.get("icon")),
            "skills": char_skills,
            "ranks": char_ranks,
            "traces": char_traces,
            "bonus": char_bonus,
        })

    # ===== 光锥 =====
    out_lcs = []
    for lid, lc in sorted(
        light_cones.items(),
        key=lambda kv: (-int(kv[1].get("rarity", 0)), kv[0]),
    ):
        r = lc_ranks.get(lid, {})
        params = (r.get("params") or [[]])[0]
        out_lcs.append({
            "id": lid,
            "name": lc.get("name", lid),
            "rarity": lc.get("rarity", 0),
            "path": lc.get("path", ""),
            "icon": use(lc.get("icon")),
            "skill": r.get("skill", ""),
            "desc": render_desc(r.get("desc", ""), params),
        })

    # ===== 遗器套装 =====
    pieces_by_set: dict[str, dict[str, dict]] = {}
    for rel in relics.values():
        sid = rel.get("set_id", "")
        t = rel.get("type", "")
        slot = pieces_by_set.setdefault(sid, {})
        if t and t not in slot:
            slot[t] = {
                "type": t,
                "name": rel.get("name", ""),
                "icon": use(rel.get("icon")),
            }

    out_sets = []
    for sid, s in sorted(
        relic_sets.items(),
        key=lambda kv: int(kv[0]) if kv[0].isdigit() else 0,
    ):
        slot = pieces_by_set.get(sid, {})
        pieces = [slot[t] for t in PIECE_ORDER if t in slot]
        out_sets.append({
            "id": sid,
            "name": s.get("name", sid),
            "icon": use(s.get("icon")),
            "desc": s.get("desc", []),
            "pieces": pieces,
        })

    try:
        with open(os.path.join(ROOT, "teams.json"), encoding="utf-8") as f:
            team_data = json.load(f)
    except FileNotFoundError:
        team_data = {"version": "", "updatedAt": "", "teams": []}

    valid_ids = {c["id"] for c in out_chars}
    for team in team_data.get("teams", []):
        missing_ids = [m.get("id") for m in team.get("members", []) if m.get("id") not in valid_ids]
        if missing_ids:
            sys.exit(f"teams.json 中配队「{team.get('id')}」引用了不存在的角色 ID：{', '.join(map(str, missing_ids))}")

    data = {
        "version": git_version(src),
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "source": "Mar-7th/StarRailRes",
        "paths": path_map,
        "elements": element_map,
        "characters": out_chars,
        "lightCones": out_lcs,
        "relicSets": out_sets,
        "teams": team_data.get("teams", []),
        "teamsUpdatedAt": team_data.get("updatedAt", ""),
    }

    # 拷贝资源
    missing = 0
    for rel in sorted(used_assets):
        src_file = os.path.join(src, rel)
        dst_file = os.path.join(assets_dst, rel)
        os.makedirs(os.path.dirname(dst_file), exist_ok=True)
        shutil.copy2(src_file, dst_file)

    # data.js（内联赋值，file:// 直接打开也不会有 fetch 跨域问题）
    with open(os.path.join(dist, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.SR_DATA = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    # 拷贝页面、样式脚本与 PWA 资源
    for name in ("index.html", "font.css", "OFL.txt", "LICENSE", "manifest.json", "service-worker.js"):
        src_file = os.path.join(ROOT, name)
        if os.path.exists(src_file):
            shutil.copy2(src_file, os.path.join(dist, name))
    for folder in ("css", "js", "icons"):
        src_dir = os.path.join(ROOT, folder)
        if os.path.isdir(src_dir):
            shutil.copytree(src_dir, os.path.join(dist, folder), dirs_exist_ok=True)

    total_size = sum(
        os.path.getsize(os.path.join(dp, fn))
        for dp, _, fns in os.walk(dist) for fn in fns
    )
    print(f"角色 {len(out_chars)} 名（跳过未实装占位 {skipped_placeholder} 个）")
    print(f"光锥 {len(out_lcs)} 张，遗器套装 {len(out_sets)} 套，配队 {len(data['teams'])} 套")
    print(f"资源 {len(used_assets)} 个，缺失 {missing}")
    print(f"产物目录 {dist}（{total_size / 1e6:.1f} MB）")


if __name__ == "__main__":
    main()
