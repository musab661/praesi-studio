// Test-Hook: schreibt nur Kennzahlen, nie Chat-Inhalte.
// Aufruf durch Claude Code, Hook-Daten kommen als JSON über stdin.
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'out');

// Token je Nachricht nur einmal zählen: dieselbe message.id steht in mehreren Zeilen.
function tokens(file) {
  const byId = new Map();
  if (!file || !fs.existsSync(file)) return null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    let e; try { e = JSON.parse(line); } catch { continue; }
    const u = e.message && e.message.usage;
    if (u) byId.set(e.message.id, { u, model: e.message.model });
  }
  const t = { input: 0, output: 0, cache_read: 0, cache_write: 0, modelle: [] };
  for (const { u, model } of byId.values()) {
    t.input += u.input_tokens || 0;
    t.output += u.output_tokens || 0;
    t.cache_read += u.cache_read_input_tokens || 0;
    t.cache_write += u.cache_creation_input_tokens || 0;
    if (!t.modelle.includes(model)) t.modelle.push(model);
  }
  return t;
}

let raw = '';
process.stdin.on('data', d => raw += d).on('end', () => {
  const h = JSON.parse(raw);
  fs.mkdirSync(out, { recursive: true });
  const row = {
    zeit: new Date().toISOString(), event: h.hook_event_name, session: h.session_id,
    agent_id: h.agent_id, agent_typ: h.agent_type,
    felder: Object.keys(h), // nur Feldnamen, keine Werte
    tokens: tokens(h.transcript_path), subagent_tokens: tokens(h.agent_transcript_path)
  };
  fs.appendFileSync(path.join(out, 'events.jsonl'), JSON.stringify(row) + '\n');
});
