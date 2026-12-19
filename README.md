# TamoLeve

Tracker diário de dieta com um Tamagotchi: o **Tamo**, uma criaturinha
verde-menta com uma folhinha na cabeça. Você registra as refeições, fecha o
dia e alimenta o Tamo arrastando as comidinhas até ele. O humor dele reflete
como a dieta está indo.

PWA mobile-first e **local-first**: tudo fica no aparelho, sem servidor nem
conta. Funciona offline e pode ser instalado na tela inicial.

## Telas

- **Diário**: sequência 🔥, seletor de data, fechamento do dia ("Dieta
  cumprida hoje?" → *Sim* ou *Não*, e no *Não* a oferta de usar um boost),
  carrossel 3D de refeições com o card laranja de **Refeições Extras** sempre
  por último, e o botão *+ Adicionar Refeição*.
- **Tamo**: o bichinho no cenário, com humor e sequência. Cada refeição
  registrada vira uma comidinha no chão; arraste até ele (toque ou mouse) para
  ver o pulinho, o balão de fala e os brilhos. *Carinho 👋* e *Usar Boost do
  Mês* ficam embaixo.
- **Perfil**: nome e objetivo editáveis, calendário mensal (cumprida, vazia,
  extra 🟠, boost ⭐), *Boosts usados este mês: X / 5*, peso atual, registro
  de peso e gráfico de evolução. Também traz o backup em JSON
  (exportar/importar), a instalação, o tutorial e o reset.
- **Onboarding**: 4 passos no primeiro acesso, com *Pular* e *Começar*.

## Regras

Nada é contador incremental: sequência, boosts e humor são recalculados a
partir dos registros diários (`src/lib/rules.ts`), então editar um dia passado
recalcula tudo na hora.

- **Sequência**: dias consecutivos com dieta cumprida **ou** boost. O dia de
  hoje, ainda em aberto, não quebra a contagem.
- **Boosts**: 5 por mês-calendário (o do dia salvo), 1 por dia, só para hoje
  ou dias passados e nunca num dia cumprido. A cota volta todo dia 1º. Marcar
  "Sim, cumpri" num dia salvo devolve o boost.
- **Humor do Tamo**, em ordem de prioridade:
  1. boost no dia → **contrariado** (segura a estrela, "Aceito dessa vez!");
  2. 2+ extras no dia, ou 4+ nos últimos 3 dias → **gordinho**;
  3. dia fechado como "não cumpri" → **doente/triste**;
  4. dieta cumprida ou metade das refeições registradas → **feliz**;
  5. de manhã, logo depois de um bom dia → **feliz**;
  6. senão (poucas marcações, dias sem registro) → **doente/triste**.
- **Comidinhas**: refeição marcada como feita (ou extra registrado) e com
  `fedToPet: false`. Desmarcar a refeição tira a comidinha do chão.

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # regras de sequência, boosts, humor e importação
npm run build      # gera dist/ (PWA com service worker)
npm run preview    # serve o dist/ — é aqui que o PWA funciona de verdade
```

Requer Node 22+. No primeiro acesso o app abre com **dados de exemplo**
(três semanas de histórico, sequência de 7 dias, 2 boosts no mês, extras,
curva de peso e duas comidinhas esperando o Tamo) para dar para testar de
cara. Em Perfil → *Apagar todos os dados* você começa do zero.

Para testar no celular pela rede local: `npm run dev -- --host` e abra o
endereço `Network:`. Instalar na tela inicial e o modo offline exigem HTTPS,
ou seja, uma URL publicada.

## Publicando

O `vercel.json` já configura o build, o fallback de rota e o cache do service
worker. Basta importar o repositório na Vercel, ou rodar `npx vercel --prod`.
Qualquer hospedagem estática com HTTPS serve.

## Dados e backup

`src/lib/storage.ts` é a única camada que toca o armazenamento (hoje
`localStorage`, com `navigator.storage.persist()` para o navegador não apagar
os dados). Trocar por IndexedDB ou por nuvem é mexer só nesse arquivo.

O backup exporta o estado inteiro em JSON. A importação aceita esse arquivo
e também o JSON de exemplo do handover (com `boostUsageByMonth` e refeições
sem o campo `done`).

## Estrutura

```
src/
  lib/          tipos, regras puras, ações, persistência, seed, datas
  components/   Tamo (SVG animado), carrossel 3D, cards, folhas, calendário, gráfico
  screens/      Diário, Tamo, Perfil
tests/          regras de negócio (node --test)
```

Stack: React 19, Vite 7, TypeScript, Tailwind CSS 4, framer-motion, recharts
(carregado sob demanda), lucide-react, vite-plugin-pwa e fontes Nunito e DM
Sans empacotadas, para funcionar offline.

## Roadmap

- Estimativa automática de calorias (o campo `caloriesEstimate` e o selo
  "em breve" já estão no lugar).
- Sincronização em nuvem (Supabase), quando fizer sentido usar mais de um aparelho.
