export type Die = 4 | 6 | 8 | 10 | 12 | 20 | 100;
export type Term = { sides: Die; count: number };
export type CustomRoll = { id: string; name: string; kind: 'd20' | 'damage'; count: number; modifier: number; mode: 'normal' | 'advantage' | 'disadvantage'; terms: Term[]; damageId?: string };
export type RollResult = { id: string; name: string; kind: 'd20' | 'damage'; lines: string[]; summary?: string; damageTotal?: number; timestamp: number };

export function randomDie(sides: number): number {
  const limit = Math.floor(4294967296 / sides) * sides;
  const values = new Uint32Array(1);
  do { crypto.getRandomValues(values); } while (values[0] >= limit);
  return values[0] % sides + 1;
}
export function validateRoll(r: CustomRoll): boolean {
  return !!r && typeof r.id === 'string' && r.id.length <= 64 && typeof r.name === 'string' && r.name.trim().length > 0 && r.name.length <= 80 && ['d20','damage'].includes(r.kind) && Number.isInteger(r.count) && r.count >= 1 && r.count <= 20 && Number.isInteger(r.modifier) && Math.abs(r.modifier) <= 10000 && ['normal','advantage','disadvantage'].includes(r.mode) && Array.isArray(r.terms) && r.terms.length <= 8 && r.terms.every(t => [4,6,8,10,12,20,100].includes(t.sides) && Number.isInteger(t.count) && t.count >= 1 && t.count <= 20) && r.terms.reduce((n,t) => n+t.count,0) <= 40 && (r.damageId === undefined || (typeof r.damageId === 'string' && r.damageId.length <= 64));
}
export function executeRoll(r: CustomRoll, damage: CustomRoll | undefined, target: number | undefined, roll: (sides: number) => number = randomDie): RollResult {
  if (!validateRoll(r) || (target !== undefined && (!Number.isSafeInteger(target) || Math.abs(target) > 10000)) || (damage && (!validateRoll(damage) || damage.kind !== 'damage'))) throw new Error('Configuração inválida');
  const lines: string[] = []; const totals: number[] = []; let hits = 0; let criticals = 0;
  let damageTotal: number | undefined = r.kind === 'd20' && damage && target !== undefined ? 0 : undefined;
  function damageOnce(d: CustomRoll, critical: boolean): number {
    let total = d.modifier; const details: string[] = [];
    for (const term of d.terms) { const dice = Array.from({length:term.count * (critical ? 2 : 1)}, () => roll(term.sides)); total += dice.reduce((a,b)=>a+b,0); details.push(`${dice.length}d${term.sides} [${dice.join(', ')}]`); }
    lines.push(`Dano${critical ? ' crítico' : ''}: ${details.join(' + ')} ${d.modifier >= 0 ? '+' : ''}${d.modifier} = ${total}`); return total;
  }
  if (r.kind === 'damage') damageTotal = damageOnce(r,false);
  else for (let i=0;i<r.count;i++) {
    const dice = Array.from({length:r.mode === 'normal' ? 1 : 2},()=>roll(20));
    const chosen = r.mode === 'advantage' ? Math.max(...dice) : r.mode === 'disadvantage' ? Math.min(...dice) : dice[0];
    const extras = r.terms.flatMap(t => Array.from({length:t.count},()=>({sides:t.sides,value:roll(t.sides)})));
    const total = chosen + r.modifier + extras.reduce((n,d)=>n+d.value,0);
    const hit = target === undefined ? undefined : chosen === 20 || (chosen !== 1 && total >= target);
    totals.push(total);
    if (hit) { hits++; if (chosen === 20) criticals++; }
    let discarded = false;
    const displayed = dice.map(value => {
      if (dice.length > 1 && !discarded && value !== chosen) { discarded = true; return `~~${value}~~`; }
      return String(value);
    });
    if (dice.length > 1 && !discarded) displayed[1] = `~~${displayed[1]}~~`;
    const modifier = r.modifier === 0 ? '' : ` ${r.modifier > 0 ? '+' : '-'} ${Math.abs(r.modifier)}`;
    const extra = extras.map(d => ` + d${d.sides}[${d.value}]`).join('');
    lines.push(`d20[${displayed.join(', ')}]${modifier}${extra} = ${total}${hit === undefined ? '' : hit ? chosen === 20 ? ' · crítico' : ' · acerto' : ' · erro'}`);
    if (hit && damage) damageTotal = (damageTotal ?? 0) + damageOnce(damage, chosen === 20);
  }
  const summary = r.kind === 'd20' ? (target === undefined ? `Resultados: ${totals.join(', ')}` : `Acertos: ${hits}/${r.count} · Críticos: ${criticals}`) : undefined;
  return { id: '', name:r.name, kind:r.kind, lines, summary, damageTotal, timestamp:Date.now() };
}
