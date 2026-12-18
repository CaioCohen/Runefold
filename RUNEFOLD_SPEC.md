# Runefold — Project Specification

## 1. Overview

Runefold é um Virtual Tabletop (VTT) web destinado à realização de sessões privadas de RPG de mesa com amigos.

O objetivo é oferecer uma mesa compartilhada, simples, rápida e independente de sistema de RPG, permitindo que um mestre importe mapas e tokens e que os jogadores interajam com eles em tempo real.

A primeira versão será baseada no código-fonte do Owlbear Rodeo 1.0, disponibilizado em:

https://github.com/owlbear-rodeo/owlbear-rodeo-legacy

Runefold terá identidade visual própria e será um projeto mantido e evoluído de forma independente, respeitando os termos de uso do código original.

## 2. Objectives

- Disponibilizar um VTT funcional para sessões privadas de RPG.
- Preservar as funcionalidades essenciais já existentes na versão legada.
- Evitar reimplementações e complexidade desnecessária.
- Permitir acesso remoto por navegador, sem instalação para os jogadores.
- Sincronizar ações entre participantes em tempo real.
- Manter os custos de infraestrutura em R$ 0 por mês, sempre que possível.
- Permitir melhorias e funcionalidades próprias no futuro.

## 3. Scope

### 3.1. Core features (MVP)

#### Rooms

- Criar e ingressar em mesas privadas.
- Compartilhar o link de acesso com os jogadores.
- Restringir o acesso de terceiros não convidados.
- Exibir participantes conectados e feedback sobre conexão ou desconexão.

#### Maps

- Importar imagens de mapas pelo computador.
- Armazenar mapas localmente no navegador.
- Selecionar e trocar o mapa ativo da sessão.
- Configurar tamanho, alinhamento e visibilidade do grid.
- Permitir zoom e movimentação independente da câmera.

#### Tokens

- Importar imagens personalizadas, incluindo imagens com transparência.
- Reutilizar tokens previamente importados.
- Adicionar, remover, duplicar, selecionar, mover, rotacionar e redimensionar tokens.
- Ajustar tokens ao grid quando desejado.
- Sincronizar as alterações com os demais participantes autorizados.

#### Table tools

- Fog of War manual, controlado pelo mestre.
- Desenhos e marcações sobre o mapa.
- Régua para medição de distâncias.
- Rolagem de dados.
- Ferramentas de seleção e manipulação de elementos.

#### Multiplayer

- Compartilhar mapas, tokens e estado da mesa com os participantes.
- Exibir movimentações remotas durante o arraste dos tokens, continuamente e com baixa latência.
- Sincronizar o estado final dos elementos após cada alteração.
- Carregar o estado atual da mesa quando um novo jogador ingressar.
- Recuperar o estado compartilhado após uma reconexão, quando o mestre estiver disponível.
- Isolar a comunicação entre mesas diferentes.

#### Persistence

- Preservar mapas, tokens e configurações no navegador do mestre.
- Assegurar que os dados existentes não sejam perdidos durante a atualização do código.
- Disponibilizar exportação e importação de backups, incluindo imagens e estado da mesa.
- Informar que a exclusão dos dados do navegador pode apagar os dados locais.

### 3.2. Out of scope (MVP)

- Contas de usuário tradicionais.
- Banco de dados remoto e armazenamento de imagens em nuvem.
- Iluminação dinâmica e visão individual automatizada.
- Automação de fichas e regras de D&D.
- Chat de voz e vídeo.
- Marketplace, monetização ou serviço público.
- Aplicativos móveis nativos.

## 4. Technical architecture

A implementação deverá reutilizar a arquitetura existente sempre que possível.

| Technology | Responsibility |
| --- | --- |
| React | Interface web |
| TypeScript | Linguagem principal |
| Konva | Renderização e interação com mapas e tokens |
| IndexedDB / Dexie.js | Persistência local |
| Node.js | Backend de comunicação |
| Socket.IO | Coordenação e eventos multiplayer |
| WebRTC | Transferência peer-to-peer de dados e imagens |
| STUN / TURN | Conectividade entre navegadores |
| Docker | Execução e testes locais |
| GitHub Actions | CI e deploy |
| GitHub Pages ou Render Static Site | Frontend, se compatível com as condições de uso |
| Render Web Service | Hospedagem do backend |

### 4.1. Frontend

O frontend será uma aplicação React executada no navegador.

Deverá manter a renderização do mapa, as ferramentas de edição, a persistência local e a comunicação com o backend.

A identidade visual de Runefold deverá utilizar nome, ícones, logotipo e tema próprios, sem reaproveitar a marca ou imitar visualmente a interface original.

### 4.2. Backend

O backend Node.js existente deverá ser reutilizado para estabelecer sessões, coordenar conexões e distribuir os eventos necessários.

Não deverá depender de um banco de dados para o MVP.

As conexões deverão utilizar HTTPS/WSS em produção. Sessões mantidas em memória podem desaparecer quando o serviço reiniciar; o mestre deverá conseguir recriá-las a partir dos dados locais.

### 4.3. Real-time synchronization

O comportamento de sincronização legado deverá ser auditado e preservado ou corrigido conforme necessário.

O movimento local deve responder imediatamente. Eventos enviados pela rede devem ser limitados em frequência quando necessário, sem comprometer a fluidez observada pelos demais participantes.

Após finalizar uma interação, a posição definitiva deve prevalecer sobre movimentos temporários. A entrada de novos participantes e a reconexão devem incluir a sincronização do estado atual.

Mapas e imagens poderão ser transferidos diretamente entre navegadores utilizando WebRTC, mantendo o mecanismo original. Se falhas de conectividade impedirem o uso, avaliar TURN antes de substituir a arquitetura.

## 5. Security and privacy

- Manter o uso restrito ao mestre e aos jogadores convidados.
- Validar permissões e associações a salas no backend sempre que aplicável.
- Não confiar exclusivamente em validações do frontend.
- Validar payloads, tamanhos de arquivos e tipos de imagem.
- Configurar CORS e origens permitidas corretamente.
- Nunca expor segredos ou credenciais no JavaScript público.
- Atualizar versões obsoletas de Node.js e revisar dependências críticas.
- Não transmitir informações reservadas do mestre desnecessariamente aos jogadores.
- Tratar Fog of War visual como recurso de jogo, não como garantia de confidencialidade de imagens já entregues ao navegador.

## 6. Deployment

### 6.1. Local development

- Clonar o repositório legado e registrar o commit de origem.
- Executar o projeto utilizando a configuração Docker existente.
- Documentar comandos de instalação, execução, testes e build no README.
- Validar os fluxos existentes antes de modificar a arquitetura.

### 6.2. Production

A infraestrutura desejada é:

- Frontend estático: GitHub Pages, preferencialmente.
- Backend Node.js/Socket.IO: Render Web Service.
- Persistência: IndexedDB no navegador do mestre.
- Comunicação: HTTPS/WSS e WebRTC.

A publicação deverá ser compatível com os termos de uso privado do código original. Caso GitHub Pages exponha o projeto de maneira incompatível com esses termos, utilizar uma hospedagem com controle de acesso ou restringir a distribuição de outra forma autorizada.

Configurar a URL do backend por ambiente, as rotas do frontend, os assets, as origens permitidas, o health check e o workflow de deploy.

Revisar a configuração original de Render e garantir que as variáveis de ambiente utilizadas correspondam às lidas pelo código.

### 6.3. Cost constraints

| Service | Target monthly cost |
| --- | ---: |
| GitHub / frontend hosting | R$ 0 |
| Render backend | R$ 0 |
| Local storage | R$ 0 |
| STUN | R$ 0 |
| Database | R$ 0 (não utilizado) |
| Total | R$ 0 |

O custo zero é uma meta condicionada às franquias gratuitas vigentes, à ausência de hospedagem privada paga e à necessidade ou não de TURN.

O sistema deverá tolerar a suspensão do backend gratuito e informar ao usuário enquanto o serviço estiver sendo reativado.

## 7. Implementation roadmap

### Phase 1 — Baseline

- [ ] Clonar o código legado e preservar a referência upstream.
- [ ] Verificar condições de uso e distribuição.
- [ ] Executar frontend e backend localmente.
- [ ] Testar criação de mesa, importação de mapa e tokens.
- [ ] Testar a comunicação multiplayer original.
- [ ] Documentar os problemas encontrados.

### Phase 2 — Modernization and branding

- [ ] Atualizar o runtime Node.js para uma versão suportada.
- [ ] Revisar dependências antigas, corrigindo incompatibilidades e vulnerabilidades relevantes.
- [ ] Implementar a identidade visual de Runefold.
- [ ] Remover referências de marca da interface, preservando os créditos e avisos exigidos.
- [ ] Executar testes de regressão.

### Phase 3 — Deployment

- [ ] Configurar hospedagem do frontend e backend autorizada.
- [ ] Configurar variáveis de ambiente e CORS.
- [ ] Configurar pipeline de CI/CD.
- [ ] Validar HTTPS, WebSockets e WebRTC em produção.
- [ ] Validar acesso restrito e isolamento de salas.

### Phase 4 — Playtesting and stability

- [ ] Testar com um mestre e até sete jogadores em redes diferentes.
- [ ] Verificar sincronização de movimentação, criação e remoção de tokens.
- [ ] Testar entrada tardia, desconexão e reconexão.
- [ ] Testar persistência local, troca de mapas e recuperação por backup.
- [ ] Corrigir problemas impeditivos para sessões reais.

## 8. Acceptance criteria

O MVP será considerado concluído quando:

- Um mestre conseguir criar uma mesa e convidar jogadores por um link.
- Os convidados conseguirem acessar a mesa pelo navegador sem instalar aplicativos.
- Todos visualizarem o mapa e os tokens compartilhados.
- Os movimentos de tokens aparecerem nos demais clientes durante o arraste e convergirem para a mesma posição final.
- Um jogador que entrar durante a sessão receber o estado atual.
- As funções básicas de grid, régua, desenhos, dados e Fog of War funcionarem.
- O mestre conseguir reabrir seus mapas e tokens após fechar o navegador.
- Um backup puder ser exportado e restaurado.
- A aplicação suportar uma sessão real de quatro horas com oito participantes, sem perda de estado ou falhas impeditivas.
- O frontend e o backend estiverem disponíveis remotamente, com acesso privado e sem depender de serviços pagos, dentro dos limites gratuitos.

## 9. Future improvements

Após a validação do MVP, poderão ser avaliadas:

- Persistência em nuvem com Supabase Database e Storage.
- Sincronização centralizada via Supabase Realtime, caso a solução original se torne insuficiente.
- Biblioteca de assets compartilhada.
- Gerenciamento de campanhas e múltiplas cenas.
- Contas de mestre e jogadores, com permissões individuais.
- Tracker de iniciativa, HP e condições.
- Ferramentas específicas para D&D 2024.
- Iluminação dinâmica e tokens animados.
- Migração de ferramentas de build e gerenciamento de estado, caso traga benefícios concretos.

## 10. Development principles

- Reutilizar antes de reimplementar.
- Fazer alterações incrementais, com testes de regressão.
- Priorizar estabilidade multiplayer e simplicidade de uso.
- Evitar bancos de dados e serviços externos até que sejam necessários.
- Não realizar reescritas extensas apenas para atualizar a stack.
- Registrar decisões arquiteturais relevantes no repositório.

## 11. Attribution and usage restrictions

O código-base original pertence aos seus respectivos autores. O README upstream disponibiliza o código para uso privado, não comercial e sem fins lucrativos.

Runefold deverá manter os créditos e avisos aplicáveis, distinguir claramente componentes originais e alterações próprias e não assumir que o código pode ser redistribuído publicamente ou comercializado.

Qualquer distribuição pública ou mudança para uso comercial dependerá da confirmação das permissões dos titulares dos direitos.
