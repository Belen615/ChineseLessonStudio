function publicSearch(cards, q) {
  if (!Array.isArray(cards) || !q || typeof q !== 'object') return [];
  const nm = v => String(v ?? '').trim().toLowerCase();
  const sp = nm(q.特殊班級);
  if (q.特殊班級 === true || (sp && !/^(無|否|沒有|一般|正常|none|no|false)$/.test(sp))) return [];
  const ts = [];
  for (const f of '母語 環境 年齡 人數 程度 先備 目標 課次 類型 階段 全課時間'.split(' '))
    for (const t of nm(q[f]).split(/[\s,，、;；/|]+/)) if (t) ts.push([f, t]);
  if (!ts.length) return [];
  const res = [];
  cards.forEach((c, i) => {
    if (!c || typeof c !== 'object') return;
    const tags = Array.isArray(c.tags) ? c.tags.map(nm).filter(Boolean) : [];
    const tip = nm(c.tip), lim = nm(c.limit);
    let sc = 0, blk = 0, hs = new Set();
    for (const [f, t] of ts) {
      const l2 = t.length > 1;
      if (l2 && ['不適用','非','排除'].some(p => lim.includes(p + t))) { blk = 1; break; }
      let s = 0;
      for (const g of tags)
        if (g === t || g === f + ':' + t) s = 5;
        else if (s < 3 && l2 && (g.includes(t) || (g.length > 1 && t.includes(g)))) s = 3;
      if (!s && l2 && tip.includes(t)) s = 1;
      if (s) sc += s, hs.add(f);
    }
    if (!blk && sc) res.push({ c, sc, h: hs.size, i });
  });
  res.sort((a, b) => b.sc - a.sc || b.h - a.h || a.i - b.i);
  return res.slice(0, 5).map(x => x.c);
}

