import React, { useMemo, useState } from 'react';

type Roll = { id: number; formula: string; total: number; parts: number[] };

function rollOnce(sides: number) {
  return Math.floor(Math.random() * sides) + 1;
}

function parseAndRoll(formula: string): { total: number; parts: number[] } {
  // Very small parser: supports NdM[+/-K], e.g., 2d6+1, d20, 3d8-2
  const m = formula.trim().match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!m) return { total: NaN, parts: [] };
  const count = Math.max(1, parseInt(m[1] || '1', 10));
  const sides = parseInt(m[2], 10);
  const mod = m[3] ? parseInt(m[3], 10) : 0;
  const parts: number[] = Array.from({ length: count }, () => rollOnce(sides));
  const total = parts.reduce((a, b) => a + b, 0) + mod;
  return { total, parts };
}

export function DiceRoller() {
  const [formula, setFormula] = useState('1d20');
  const [history, setHistory] = useState<Roll[]>(() => {
    try {
      const raw = localStorage.getItem('synapse:dice:history');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [] as Roll[];
  });
  const [rolling, setRolling] = useState(false);

  const presets = useMemo(() => ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', '2d6', '3d6'], []);

  function doRoll(custom?: string) {
    const f = (custom || formula).replace(/^d(\d+)$/i, '1d$1');
    const r = parseAndRoll(f);
    if (Number.isNaN(r.total)) return;
    setRolling(true);
    setTimeout(() => {
      setHistory((h) => {
        const next = [{ id: Date.now(), formula: f, total: r.total, parts: r.parts }, ...h].slice(0, 30);
        try { localStorage.setItem('synapse:dice:history', JSON.stringify(next)); } catch {}
        return next;
      });
      setRolling(false);
    }, 250);
  }

  function clear() {
  setHistory([]);
  try { localStorage.removeItem('synapse:dice:history'); } catch {}
  }

  return (
    <div className="dice-panel">
      <div className="dice-row">
        <input
          aria-label="Dice formula"
          className="dice-input"
          value={formula}
          onChange={(e) => setFormula(e.target.value)}
          placeholder="e.g., 2d6+1"
        />
        <button className="pill" onClick={() => doRoll()}>Roll</button>
        <button className="pill" onClick={clear} title="Clear history">Clear</button>
      </div>
      <div className="dice-presets">
        {presets.map((p) => (
          <button key={p} className="pill" onClick={() => doRoll(p)}>{p}</button>
        ))}
        <span style={{ marginLeft: 6, opacity: 0.8 }}>Modifiers:</span>
        <button className="pill" onClick={() => setFormula((f) => (/(\+|-)\d+$/.test(f) ? f.replace(/(\+|-)\d+$/, (m)=>`+${parseInt(m)||0 + 1}`) : `${f}+1`))}>+1</button>
        <button className="pill" onClick={() => setFormula((f) => (/(\+|-)\d+$/.test(f) ? f.replace(/(\+|-)\d+$/, (m)=>`-${Math.abs(parseInt(m)||0 + 1)}`) : `${f}-1`))}>-1</button>
      </div>
      <div className="dice-history">
        {rolling && <div className="muted">Rolling…</div>}
        {history.length === 0 ? (
          <div className="muted">No rolls yet.</div>
        ) : (
          history.map((r) => {
            const crit = /d(\d+)/i.test(r.formula)
              ? ((): boolean => {
                  const m = r.formula.match(/(\d*)d(\d+)/i);
                  if (!m) return false;
                  const cnt = Math.max(1, parseInt(m[1] || '1', 10));
                  const sides = parseInt(m[2], 10);
                  // crit if any die is max and only one die, or if all dice are max for multi-dice
                  if (cnt === 1) return r.parts[0] === sides;
                  return r.parts.length === cnt && r.parts.every((p) => p === sides);
                })()
              : false;
            return (
              <div className={`dice-item${crit ? ' crit' : ''}`} key={r.id}>
              <div className="dice-formula">{r.formula}</div>
              <div className="dice-total">{r.total}</div>
              <div className="dice-parts">[{r.parts.join(', ')}]</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
