// Sloučí XMLTV soubory (m.tv.sms.cz, mujtvprogram.cz) do jednoho. Pro každou stanici (podle id)
// se použije zdroj, který má víc pořadů. Bez závislostí, jen Node.
const fs = require('fs')

const [, , out, ...inputs] = process.argv
const CH = /<channel\b[^>]*\bid="([^"]*)"[^>]*>[\s\S]*?<\/channel>/g
const PR = /<programme\b[^>]*\bchannel="([^"]*)"[^>]*>[\s\S]*?<\/programme>/g

const sources = []
for (const f of inputs) {
  if (!fs.existsSync(f)) {
    console.log(`${f}: chybí`)
    continue
  }
  const xml = fs.readFileSync(f, 'utf8')
  const channels = new Map()
  const programmes = new Map()
  for (const m of xml.matchAll(CH)) channels.set(m[1], m[0])
  for (const m of xml.matchAll(PR)) {
    if (!programmes.has(m[1])) programmes.set(m[1], [])
    programmes.get(m[1]).push(m[0])
  }
  let total = 0
  for (const v of programmes.values()) total += v.length
  console.log(`${f}: ${channels.size} stanic, ${programmes.size} s pořady, ${total} pořadů`)
  sources.push({ f, channels, programmes })
}
if (!sources.length) {
  console.error('Žádný zdroj nevrátil data')
  process.exit(1)
}

const ids = new Set()
for (const s of sources) for (const id of s.programmes.keys()) ids.add(id)

const chOut = []
const prOut = []
let from = {}
for (const id of ids) {
  let best = null
  for (const s of sources) {
    const n = (s.programmes.get(id) || []).length
    if (n > 0 && (!best || n > best.n)) best = { s, n }
  }
  if (!best) continue
  from[best.s.f] = (from[best.s.f] || 0) + 1
  const ch = best.s.channels.get(id) || sources.map((s) => s.channels.get(id)).find(Boolean)
  if (ch) chOut.push(ch)
  prOut.push(...best.s.programmes.get(id))
}

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<tv generator-info-name="TV-Program-CZ-epg">\n' +
  chOut.join('\n') + '\n' + prOut.join('\n') + '\n</tv>\n'
fs.writeFileSync(out, xml)
const stats = `Stanic: ${chOut.length}, pořadů: ${prOut.length}\nZdroje: ${JSON.stringify(from)}\n`
fs.writeFileSync('stats.txt', stats)
console.log(stats)
