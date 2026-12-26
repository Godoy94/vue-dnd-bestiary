# D&D Bestiary

Bestiário de monstros de **D&D 5e** construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **D&D 5e API** (pública, com CORS liberado e sem chave de API).

![Captura de tela do D&D Bestiary](docs/screenshot.png)

## Funcionalidades

- **Bestiário com os 334 monstros** do SRD 5.1 em cartões com ilustração, tipo, ND, Classe de Armadura e Pontos de Vida, com paginação.
- **Busca por nome**, **filtro por nível de desafio** (faixas de ND), **filtro por tipo** e **ordenação** por nome ou ND.
- **Ficha de combate** completa: ND e XP, CA, PV e dados de vida, deslocamento, os seis atributos com modificadores, sentidos, idiomas, resistências, imunidades, traços, ações, reações e ações lendárias.
- **Construtor de encontros** salvo no `localStorage`: adiciona monstros pelos cartões ou pela ficha, ajusta quantidades, calcula XP total, multiplicador por número de monstros e XP ajustado.
- **Dificuldade do encontro** (Trivial, Fácil, Médio, Difícil ou Mortal) calculada pelos limiares de XP do Livro do Mestre conforme o tamanho e o nível do grupo, também salvos no `localStorage`.
- Tipos, tamanhos, alinhamentos e frações de ND traduzidos para português.
- Carregamento das fichas sob demanda e em segundo plano, com concorrência limitada.
- **Estados de carregamento, erro com nova tentativa e estado vazio**.
- Layout responsivo com tema escuro e interface em português (pt-BR).

## API utilizada

- `GET https://www.dnd5eapi.co/api/2014/monsters`
- `GET https://www.dnd5eapi.co/api/2014/monsters/{index}`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (EncontroPanel, FichaMonstro, MonstroCard, Paginacao, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (dndApi)
├── types/ (monstro)
├── utils/ (monstro: traduções, ND, filtros, paginação, encontros e dificuldade)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
