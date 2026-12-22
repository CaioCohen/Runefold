import React, { useState } from "react";
import { Box, Button, Flex, IconButton, Input, Select, Text } from "theme-ui";
import { v4 as uuid } from "uuid";
import { useCustomRolls } from "../../contexts/CustomRollContext";
import { CustomRoll, Die, Term, executeRoll, validateRoll } from "../../helpers/customRolls";

const blank = (): CustomRoll => ({ id: uuid(), name: "", kind: "d20", count: 1, modifier: 0, mode: "normal", terms: [] });
const fieldStyle = { bg: "background", color: "text", border: "1px solid", borderColor: "border", borderRadius: 4, fontFamily: "body2", fontSize: 1, minWidth: 0, "& option": { backgroundColor: "background", color: "text" } };
const labelStyle = { display: "block", fontFamily: "body2", fontSize: 0, color: "gray", mb: 1 };

export default function CustomRollPanel() {
  const { rolls, ready, save, remove, publish } = useCustomRolls();
  const [form, setForm] = useState<CustomRoll | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<CustomRoll | null>(null);
  const [target, setTarget] = useState("");
  const [attacks, setAttacks] = useState("1");
  const [mode, setMode] = useState<CustomRoll["mode"]>("normal");

  function update(part: Partial<CustomRoll>) { if (form) setForm({ ...form, ...part }); }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form || !validateRoll({ ...form, count: 1 })) { setError("Confira nome, quantidades e modificador."); return; }
    try { await save({ ...form, count: 1, mode: "normal" }); setForm(null); setError(""); }
    catch { setError("Não foi possível salvar no navegador."); }
  }
  async function del(roll: CustomRoll) {
    const linked = rolls.filter((item) => item.damageId === roll.id);
    if (!window.confirm(linked.length ? `Excluir ${roll.name}? ${linked.length} rolagem(ns) perderão o vínculo.` : `Excluir ${roll.name}?`)) return;
    try { await remove(roll.id); } catch { setError("Não foi possível excluir."); }
  }
  function run(roll: CustomRoll, value?: number, count = 1, selectedMode: CustomRoll["mode"] = "normal") {
    const linked = rolls.find((item) => item.id === roll.damageId);
    if (roll.damageId && !linked) { setError("Dano vinculado não encontrado."); return; }
    try { publish(executeRoll({ ...roll, count, mode: selectedMode }, linked, value)); setPending(null); setError(""); }
    catch { setError("Configuração ou target inválido."); }
  }
  function termChange(index: number, part: Partial<Term>) {
    if (form) update({ terms: form.terms.map((term, i) => i === index ? { ...term, ...part } : term) });
  }
  function startRoll(roll: CustomRoll) {
    setError("");
    if (roll.kind === "d20") { setTarget(""); setAttacks("1"); setMode("normal"); setPending(roll); }
    else run(roll);
  }
  const back = () => { setForm(null); setPending(null); setError(""); };
  const heading = form ? (rolls.some((item) => item.id === form.id) ? "Editar rolagem" : "Nova rolagem") : pending ? "Rolar ataque" : "Customizadas";

  return <Box bg="overlay" sx={{ position: "absolute", left: "50px", top: 0, width: "220px", maxWidth: "60vw", maxHeight: "100%", overflowY: "auto", pointerEvents: "all", zIndex: 5, borderRadius: 4, boxShadow: "0 4px 16px rgba(0,0,0,.25)", backdropFilter: "blur(8px)", color: "text" }}>
    <Flex sx={{ alignItems: "center", gap: 2, px: 3, py: 2, borderBottom: "1px solid", borderColor: "border" }}>
      {(form || pending) && <IconButton type="button" aria-label="Voltar" title="Voltar" onClick={back} sx={{ width: 28, height: 28, flexShrink: 0 }}>←</IconButton>}
      <Text variant="heading" sx={{ fontSize: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{heading}</Text>
    </Flex>
    <Box p={2}>
      {form ? <Box as="form" onSubmit={submit}>
        <Box mb={2}><Text as="label" sx={labelStyle}>Título</Text><Input aria-label="Título" sx={fieldStyle} value={form.name} maxLength={80} onChange={(e) => update({ name: e.target.value })} /></Box>
        <Box mb={2}><Text as="label" sx={labelStyle}>Tipo</Text><Select aria-label="Tipo de rolagem" sx={fieldStyle} value={form.kind} onChange={(e) => update({ kind: e.target.value as "d20" | "damage", terms: [], damageId: undefined })}><option value="d20">d20</option><option value="damage">Damage</option></Select></Box>
        <Box mb={2}><Text as="label" sx={labelStyle}>Modificador</Text><Input aria-label="Modificador" type="number" min={-10000} max={10000} sx={fieldStyle} value={form.modifier} onChange={(e) => update({ modifier: Number(e.target.value) })} /></Box>
        <Text sx={labelStyle}>{form.kind === "d20" ? "Dados adicionais" : "Dados de dano"}</Text>
        {form.terms.map((term, index) => <Flex key={index} sx={{ gap: 1, alignItems: "center", mb: 1 }}>
          <Input aria-label={`Quantidade de dados ${index + 1}`} type="number" min={1} max={20} sx={{ ...fieldStyle, width: 58 }} value={term.count} onChange={(e) => termChange(index, { count: Number(e.target.value) })} />
          <Select aria-label={`Tipo de dado ${index + 1}`} sx={{ ...fieldStyle, flex: 1 }} value={term.sides} onChange={(e) => termChange(index, { sides: Number(e.target.value) as Die })}>{[4, 6, 8, 10, 12, 20, 100].map((die) => <option key={die} value={die}>d{die}</option>)}</Select>
          <IconButton type="button" aria-label="Remover dado" onClick={() => update({ terms: form.terms.filter((_, i) => i !== index) })} sx={{ width: 28, height: 28 }}>×</IconButton>
        </Flex>)}
        <Button type="button" variant="secondary" sx={{ width: "100%", mb: 2, fontSize: 1 }} onClick={() => update({ terms: [...form.terms, { sides: 4, count: 1 }] })} disabled={form.terms.length >= 8}>+ Adicionar dado</Button>
        {form.kind === "d20" && <Box mb={2}><Text as="label" sx={labelStyle}>Dano vinculado</Text><Select aria-label="Dano vinculado" sx={fieldStyle} value={form.damageId || ""} onChange={(e) => update({ damageId: e.target.value || undefined })}><option value="">Nenhum</option>{rolls.filter((item) => item.kind === "damage").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></Box>}
        <Button type="submit" sx={{ width: "100%" }}>Salvar</Button>
      </Box> : pending ? <Box as="form" onSubmit={(event) => {
        event.preventDefault(); const trimmed = target.trim(); const count = Number(attacks);
        if (!/^\d+$/.test(attacks) || !Number.isInteger(count) || count < 1 || count > 20) { setError("Informe entre 1 e 20 ataques."); return; }
        if (trimmed && (!/^-?\d+$/.test(trimmed) || Math.abs(Number(trimmed)) > 10000)) { setError("Target inválido."); return; }
        run(pending, trimmed ? Number(trimmed) : undefined, count, mode);
      }}>
        <Text sx={{ display: "block", mb: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={pending.name}>{pending.name}</Text>
        <Box mb={2}><Text as="label" sx={labelStyle}>Quantidade de ataques</Text><Input aria-label="Quantidade de ataques" type="number" min={1} max={20} required sx={fieldStyle} value={attacks} onChange={(e) => setAttacks(e.target.value)} /></Box>
        <Box mb={2}><Text as="label" sx={labelStyle}>Modo</Text><Select aria-label="Modo" sx={fieldStyle} value={mode} onChange={(e) => setMode(e.target.value as CustomRoll["mode"])}><option value="normal">Normal</option><option value="advantage">Vantagem</option><option value="disadvantage">Desvantagem</option></Select></Box>
        <Box mb={3}><Text as="label" sx={labelStyle}>Target opcional</Text><Input aria-label="Target" type="number" placeholder="Sem target" sx={fieldStyle} value={target} onChange={(e) => setTarget(e.target.value)} /></Box>
        <Button type="submit" sx={{ width: "100%" }}>Rolar</Button>
      </Box> : <>
        {rolls.length === 0 && <Text sx={{ display: "block", color: "gray", fontFamily: "body2", fontSize: 1, px: 2, py: 3 }}>Nenhuma rolagem criada ainda.</Text>}
        {rolls.map((roll) => <Flex key={roll.id} sx={{ alignItems: "center", gap: 1, mb: 1, borderRadius: 4, bg: "muted", ":hover": { bg: "highlight" } }}>
          <Button type="button" title={roll.name} onClick={() => startRoll(roll)} sx={{ flex: 1, minWidth: 0, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", bg: "transparent", color: "text", fontFamily: "body2", fontSize: 1, px: 2, py: 2, ":hover": { bg: "transparent" } }}>{roll.name}</Button>
          <IconButton type="button" aria-label={`Editar ${roll.name}`} title="Editar" onClick={() => { setError(""); setForm({ ...roll, terms: roll.terms.map((term) => ({ ...term })) }); }} sx={{ width: 28, height: 28, flexShrink: 0 }}>✎</IconButton>
          <IconButton type="button" aria-label={`Excluir ${roll.name}`} title="Excluir" onClick={() => del(roll)} sx={{ width: 28, height: 28, flexShrink: 0 }}>×</IconButton>
        </Flex>)}
        <Button type="button" variant="secondary" disabled={!ready} onClick={() => { setForm(blank()); setError(""); }} sx={{ width: "100%", mt: 2 }}>+ Adicionar</Button>
        {!ready && <Text sx={{ display: "block", fontFamily: "body2", fontSize: 0, mt: 2 }}>Armazenamento indisponível ou carregando.</Text>}
      </>}
      {error && <Text role="alert" sx={{ display: "block", color: "#ff8888", fontFamily: "body2", fontSize: 0, mt: 2 }}>{error}</Text>}
    </Box>
  </Box>;
}
