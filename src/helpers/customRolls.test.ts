import { CustomRoll, executeRoll } from './customRolls';
const attack: CustomRoll = {id:'a',name:'Ataque',kind:'d20',count:2,modifier:3,mode:'advantage',terms:[{sides:4,count:1}],damageId:'d'};
const damage: CustomRoll = {id:'d',name:'Dano',kind:'damage',count:1,modifier:3,mode:'normal',terms:[{sides:10,count:1},{sides:6,count:1},{sides:4,count:1}]};
function roller(values: number[]) { return () => {const value=values.shift(); if (value === undefined) throw Error('dados insuficientes'); return value;}; }
test('vantagem, dado extra por ataque e dano crítico dobra apenas dados', () => {
  const result=executeRoll(attack,damage,15,roller([20,3,2, 4,5, 2,3, 1,2, 10,12,1, 2,3,4]));
  expect(result.lines[0]).toContain('crítico');
  expect(result.lines[1]).toContain('= 20');
  expect(result.lines[2]).toContain('acerto');
  expect(result.damageTotal).toBe(32);
});
test('sem target não rola dano e 1 natural erra', () => {
  const one={...attack,count:1,mode:'normal' as const};
  expect(executeRoll(one,damage,undefined,roller([20,4])).damageTotal).toBeUndefined();
  expect(executeRoll(one,damage,2,roller([1,4])).lines[0]).toContain('erro');
});
test('desvantagem escolhe menor e 20 natural acerta mesmo abaixo do target', () => {
  const one={...attack,count:1,mode:'disadvantage' as const,terms:[]};
  expect(executeRoll(one,undefined,100,roller([20,20])).lines[0]).toContain('crítico');
  expect(executeRoll(one,undefined,2,roller([20,1])).lines[0]).toContain('erro');
});
test('sem acertos o dano vinculado é zero', () => {
  const one={...attack,count:1,mode:'normal' as const};
  expect(executeRoll(one,damage,20,roller([2,1])).damageTotal).toBe(0);
});
test('formata ataque com vantagem e omite extras ausentes', () => {
  const one = {...attack, count: 1, terms: [], damageId: undefined};
  expect(executeRoll(one, undefined, undefined, roller([13, 10])).lines[0]).toBe('d20[13, ~~10~~] + 3 = 16');
  expect(executeRoll(one, undefined, undefined, roller([13, 13])).lines[0]).toBe('d20[13, ~~13~~] + 3 = 16');
});
test('resume os totais sem target e conta acertos e críticos com target', () => {
  const two={...attack,count:2,mode:'normal' as const,terms:[],damageId:undefined};
  expect(executeRoll(two,undefined,undefined,roller([10,20])).summary).toBe('Resultados: 13, 23');
  expect(executeRoll(two,undefined,15,roller([10,20])).summary).toBe('Acertos: 1/2 · Críticos: 1');
});
