import React, { createContext, useContext, useEffect, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useToasts } from 'react-toast-notifications';
import Session from '../network/Session';
import { useDatabase } from './DatabaseContext';
import { usePlayerState } from './PlayerContext';
import { useParty } from './PartyContext';
import { CustomRoll, RollResult, validateRoll } from '../helpers/customRolls';

type Entry = { result: RollResult; author: string };
type Value = { rolls: CustomRoll[]; ready: boolean; save: (roll: CustomRoll) => Promise<void>; remove: (id: string) => Promise<void>; publish: (result: RollResult) => void; logs: Entry[] };
const Context = createContext<Value | undefined>(undefined);
export function CustomRollProvider({session, children}: {session: Session; children: React.ReactNode}) {
  const { database } = useDatabase(); const player = usePlayerState(); const party = useParty(); const { addToast } = useToasts();
  const [rolls,setRolls] = useState<CustomRoll[]>([]); const [ready,setReady] = useState(false); const [logs,setLogs] = useState<Entry[]>([]);
  useEffect(() => { if (!database) return; let active = true; database.table('user').get('customRolls').then(record => { if (active) { setRolls(Array.isArray(record?.value) ? record.value.filter(validateRoll) : []); setReady(true); } }).catch(() => addToast('Não foi possível carregar rolagens customizadas')); return () => { active = false; }; },[database,addToast]);
  useEffect(() => { if (!database) return; const reload = () => { database.table('user').get('customRolls').then(record => setRolls(Array.isArray(record?.value) ? record.value.filter(validateRoll) : [])).catch(() => addToast('Não foi possível carregar rolagens customizadas')); }; window.addEventListener('custom-rolls-changed', reload); return () => window.removeEventListener('custom-rolls-changed', reload); }, [database, addToast]);
  async function store(next: CustomRoll[]) { if (!database || !ready) throw new Error('Armazenamento indisponível'); await database.table('user').put({key:'customRolls',value:next}); setRolls(next); }
  async function save(roll: CustomRoll) { if (!validateRoll(roll)) throw new Error('Configuração inválida'); await store([...rolls.filter(r => r.id !== roll.id),roll]); }
  async function remove(id: string) { await store(rolls.filter(r=>r.id !== id).map(r=>r.damageId === id ? {...r,damageId:undefined} : r)); }
  function append(result: RollResult, author: string) { setLogs(prev => prev.some(e=>e.result.id === result.id) ? prev : [{result,author},...prev].slice(0,200)); if (result.kind === 'd20') addToast(`${author}: ${result.name}${result.summary ? ` — ${result.summary}` : ''}`); if (result.damageTotal !== undefined) addToast(`${author}: ${result.name} — dano total ${result.damageTotal}`); }
  function publish(result: RollResult) { if (!session.socket?.connected) { addToast('Sem conexão: rolagem não enviada à mesa'); return; } const message = {...result,id:uuid()}; let finished = false; const timer = setTimeout(() => { if (!finished) { finished = true; addToast('Sem confirmação do servidor; a rolagem pode não ter sido entregue.'); } }, 5000); session.socket.emit('custom_roll', message, (ok: boolean) => { if (finished) return; finished = true; clearTimeout(timer); if (ok) append(message,player.nickname || 'Você'); else addToast('Não foi possível enviar a rolagem'); }); }
  useEffect(() => { const socket = session.socket; if (!socket) return; function receive(payload: any) { const r = payload?.result; if (!r || typeof r.id !== 'string' || typeof r.name !== 'string' || (r.summary !== undefined && (typeof r.summary !== 'string' || r.summary.length > 300)) || !Array.isArray(r.lines) || r.lines.length > 41 || !r.lines.every((x: unknown)=>typeof x === 'string' && x.length <= 2000)) return; append(r,party[payload.senderId]?.nickname || 'Jogador'); } socket.on('custom_roll',receive); return () => { socket.off('custom_roll',receive); }; });
  return <Context.Provider value={{rolls,ready,save,remove,publish,logs}}>{children}</Context.Provider>;
}
export function useCustomRolls() { const value=useContext(Context); if (!value) throw new Error('CustomRollProvider ausente'); return value; }
