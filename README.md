# Painel GCF Tech

Painel gamificado de vendas para bater uma meta de receita recorrente (MRR): funil de clientes, cobrança, metas diárias, XP e placas de conquista.
React + Vite + Tailwind, PWA instalável, dados só em `localStorage`.

```bash
npm install
npm run dev       # desenvolvimento (abre também na rede local, para testar no celular)
npm run build     # build de produção em dist/
npm run preview   # serve o build (o service worker só roda aqui/em produção)
npm run icons     # regera public/icon-192.png e icon-512.png
```

## Regras implementadas
- **Cliente ativo** = status `Fechado`. MRR = soma das mensalidades dos ativos.
- **Setup no mês** = setup de clientes `Fechado`/`Cancelado` com data no mês atual (setup já recebido não volta).
  Mover um card para `Fechado` atualiza a data para hoje.
- **Ofensiva**: dias seguidos com as 5 metas cumpridas. O dia de hoje em andamento não quebra a sequência;
  sábado/domingo sem metas também não (as metas são de dias úteis), mas contam se cumpridos.
- **Placas** desbloqueiam pelo nº de clientes ativos; a celebração dispara só uma vez por placa.
- **Métricas** de semana (começa na segunda) e mês vêm do histórico diário. Demos e propostas são
  contadores extras no card de metas.
- Backup: Métricas → Exportar/Importar JSON.
- **Estudos**: 10 trilhas / 29 lições em `src/estudos/conteudo.js` (edite lá para mudar o conteúdo),
  treino de objeções em flashcards e lista de livros. Concluir uma lição marca a meta "estudo" do dia.
- **Agenda "Quem chamar hoje"** (Início): leads com próximo contato até hoje, na etapa da cadência
  (dia 1 contato, 2 print, 4 demo, 7 proposta, 10 lembrete, 14 encerramento — `src/crm.js`).
  "Feito" registra o contato, soma na meta do dia e agenda o próximo passo. Fechar um cliente agenda o pós-venda em 3 dias.
- **Ficha do cliente**: contato, WhatsApp, segmento, bairro, dor R$/mês, anotações, histórico e registro de contatos
  (abordagem/follow-up/proposta avançam a cadência; cada tipo soma no contador da meta correspondente).
- **Mensagens** (Clientes → Mensagens): modelos em `src/estudos/mensagens.js` com `{contato}`, `{negocio}`, `{dor}`,
  `{mensalidade}` etc. preenchidos pelo cliente escolhido; copiar ou abrir no WhatsApp (wa.me).
- **Calculadora de retorno** (ficha do cliente ou ícone na aba Clientes): clientes perdidos/semana × valor × 4,33
  semanas = prejuízo; % recuperada é estimativa. Modo "Mostrar para o cliente", resumo para WhatsApp e salvar a dor na ficha.
- **Métricas → Evolução do MRR** (`src/analise.js`): MRR no fim de cada mês reconstruído por `fechadoEm`/`canceladoEm`
  de cada cliente; projeção pelo ritmo de fechamentos dos últimos 90 dias e ticket médio atual.
  **Funil** usa a etapa mais avançada que cada cliente alcançou (`etapaMax`), incluindo cancelados.
  **Plano para a meta**: clientes/mês e abordagens/dia útil para o prazo escolhido (taxa real com 2+ fechados; senão 1 a cada 10 do plano).
- **Revisão de sexta** (`src/revisao.js`): card no Início de sexta a domingo (e na segunda, se a da semana passada
  ficou pendente). 3 passos: números da semana × metas semanais, pipeline (quem avançou, esfriou, cobrar) e reflexão.
  O "foco da próxima semana" aparece no Início. Histórico em Métricas → Revisões.
- **Pagamentos** (`src/financeiro.js`): ao fechar, o 1º vencimento fica 1 mês depois (dia máx. 28; editável na ficha).
  Cada mês fica pago / a vencer / vence hoje / atrasado. Métricas → Financeiro mostra MRR contratado, recebido,
  a receber e em atraso; "Cobrar"/"Lembrar" abrem o WhatsApp com a mensagem certa; "Recebi" dá baixa.
  Card de cobranças no Início quando há atraso ou vencimento em até 3 dias.
- **XP e patentes** (`src/xp.js`): XP calculado a partir da atividade registrada (abordagem 10, follow-up 5,
  teste da dor 10, demo 25, proposta 30, dia 100% 20, cliente fechado 200, lição 15, revisão 50, objeção 5).
  10 patentes de Recruta a General; selo no cabeçalho. **Medalhas de esforço** com degraus na aba Placas;
  aviso na tela ao ganhar medalha ou patente.
- **Lembretes** (`src/lembretes.js`, Métricas → Ajustes): notificações de manhã (dias úteis), à tarde (só se faltar
  meta) e sexta (só se a revisão não foi feita) — disparam com o app aberto ou em segundo plano. Para garantir com
  o app fechado, "Baixar lembretes para a agenda" gera um .ics com 3 eventos recorrentes com alarme.
- **Backup na nuvem** (`src/nuvem.js`, `src/useNuvem.js`): veja a seção abaixo.
- **Metas diárias**: o botão `?` de cada meta explica o que é, como fazer, o que conta e leva à lição.

## Deploy (Vercel)
Produção: https://painel-gcf-tech.vercel.app (projeto `painel-gcf-tech`, time `equipe-gust`).
Código: https://github.com/gustavo2807v4/painel-gcf-tech (privado), ligado à Vercel.
Para publicar uma nova versão é só dar `git push` na `main` — a Vercel faz o deploy sozinha.
Outras branches geram um link de prévia, sem mexer na produção.
`vercel.json` deixa o `sw.js` sem cache (atualizações chegam logo) e os arquivos de `/assets` com cache longo.

## Instalar no celular
O PWA precisa de HTTPS (ou `localhost`). Faça deploy do `dist/` (Vercel, Netlify, Cloudflare Pages)
e use "Adicionar à tela inicial".

## Backup na nuvem (Supabase) — configurar uma vez

1. Crie uma conta e um projeto grátis em https://supabase.com (anote a senha do banco, mas o painel não usa).
2. No projeto: **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
   Isso cria a tabela `painel_backup` com RLS (cada usuário só acessa a própria linha).
3. **Authentication → URL Configuration**: em *Site URL* coloque o endereço onde o painel roda
   (ex.: `https://seu-painel.vercel.app`) e adicione também `http://localhost:5173` e `http://localhost:4173`
   em *Redirect URLs* para testar localmente.
4. **Project Settings → API**: copie a *Project URL* e a chave **anon / publishable** (nunca a `service_role`).
5. No painel: **Métricas → Ajustes → Backup na nuvem**, cole URL e chave, salve, digite seu e-mail e abra o link
   que chegar **no mesmo aparelho e navegador**.
   Alternativa: crie um `.env` a partir de `.env.example` para já embutir URL e chave no build.

Como funciona: com o backup automático ligado, 4 s depois de cada alteração os dados vão para a nuvem.
Ao entrar num aparelho novo, se a nuvem tiver algo mais novo vindo de outro aparelho, o painel pausa o backup
automático e pergunta se você quer usar o da nuvem ou manter o daqui — nada é sobrescrito sem você escolher.
O SDK do Supabase só é baixado quando a nuvem está configurada.
