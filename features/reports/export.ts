"use client"

type Cell = string | number | null | undefined

const csvCell = (v: Cell) => {
  const s = v === null || v === undefined ? "" : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** Downloads a CSV file built from headers and rows (UTF-8 with BOM so Excel opens it cleanly). */
export function downloadCsv(name: string, headers: string[], rows: Cell[][]) {
  const text = [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n")
  const blob = new Blob(["﻿", text], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export interface PrintDoc {
  title: string
  header: string
  footer: string
  subtitle: string
  kpis: { label: string; value: string }[]
  headers: string[]
  rows: string[][]
  numericCols: boolean[]
}

/** Opens a clean, print-ready page (header, KPIs, table) in a new tab and starts the print dialog (Save as PDF works there). */
export function printDocument(doc: PrintDoc) {
  const w = window.open("", "_blank")
  if (!w) return false
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(doc.title)}</title>
<style>
*{box-sizing:border-box}body{font-family:Inter,system-ui,sans-serif;color:#111;margin:32px;font-size:12px}
h1{font-size:20px;margin:0 0 4px}.muted{color:#666}.head{display:flex;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:8px;margin-bottom:16px}
.kpis{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}.kpi{border:1px solid #ddd;border-radius:8px;padding:8px 12px;min-width:120px}.kpi b{display:block;font-size:16px}
table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#f4f4f4;font-size:11px}
td.n,th.n{text-align:right}footer{margin-top:24px;color:#666;font-size:10px;border-top:1px solid #ddd;padding-top:8px}
@media print{body{margin:12mm}tr{break-inside:avoid}}
</style></head><body>
<div class="head"><div><strong>${esc(doc.header)}</strong></div><div class="muted">Generated ${esc(new Date().toLocaleString())}</div></div>
<h1>${esc(doc.title)}</h1><div class="muted">${esc(doc.subtitle)}</div>
<div class="kpis">${doc.kpis.map((k) => `<div class="kpi">${esc(k.label)}<b>${esc(k.value)}</b></div>`).join("")}</div>
<table><thead><tr>${doc.headers.map((h, i) => `<th class="${doc.numericCols[i] ? "n" : ""}">${esc(h)}</th>`).join("")}</tr></thead>
<tbody>${doc.rows.map((r) => `<tr>${r.map((c, i) => `<td class="${doc.numericCols[i] ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
<footer>${esc(doc.footer)}</footer>
<script>window.onload=function(){setTimeout(function(){window.print()},250)}</script>
</body></html>`
  w.document.open()
  w.document.write(html)
  w.document.close()
  return true
}
