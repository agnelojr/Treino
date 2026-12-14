# Meu treino

App de treino de academia para celular: fichas com Treino A e B, cargas de cada exercício, cardio, calendário dos dias treinados e evolução das cargas.

Abra https://agnelojr.github.io/Treino/ no Safari e toque em **Compartilhar → Adicionar à Tela de Início**.

Os dados ficam salvos só no aparelho de quem usa; nada é enviado para este repositório. Para levar os dados de um aparelho para outro, use **Calendário → Backup dos dados**.


## Versão 2.0
Reescrito em React + TypeScript + Tailwind (código em `app/`). Para gerar: `cd app && npm install && npm run build`, depois copiar `app/dist/index.html` e `app/dist/assets/` para a raiz e trocar o `CACHE` do `sw.js`.
