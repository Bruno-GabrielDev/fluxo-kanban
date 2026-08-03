# Fluxo — quadro Kanban

Quadro Kanban feito em React com arrastar e soltar entre colunas, dados salvos no
navegador e tema claro/escuro. Sem backend: tudo roda no cliente.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-39%20testes-6E9F18?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

## Demonstração

> Adicione aqui um GIF ou print da interface (`docs/preview.png`) depois de rodar o projeto.
> Se publicar na Vercel ou no GitHub Pages, coloque o link logo abaixo.

## Funcionalidades

- **Arrastar e soltar** cartões entre as colunas e reordenar dentro da mesma coluna
- **Criar, editar e excluir** tarefas, com título, detalhes e prioridade
- **Desfazer exclusão** por alguns segundos, sem perder o cartão por engano
- **Persistência automática** no `localStorage`, com validação do formato salvo
- **Tema claro e escuro**, com a preferência do sistema como padrão
- **Trilha de fluxo** no topo, mostrando a proporção do trabalho em cada estágio
- **Acessibilidade**: arraste também pelo teclado, foco visível, rótulos ARIA e
  respeito a `prefers-reduced-motion`

## Stack

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Interface | React 18 + Vite | Build rápido e configuração mínima |
| Arrastar e soltar | `@dnd-kit` | Acessível por teclado e sem dependência de HTML5 DnD |
| Estilos | CSS puro com custom properties | Troca de tema sem biblioteca extra |
| Testes | Vitest + Testing Library | Mesma engine do Vite, testes centrados no usuário |
| CI | GitHub Actions | Roda testes e build a cada push |

## Como rodar

```bash
git clone https://github.com/Bruno-GabrielDev/fluxo-kanban.git
cd fluxo-kanban
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173`.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build gerado |
| `npm test` | Roda a suíte de testes uma vez |
| `npm run test:watch` | Testes em modo observador |

## Arquitetura

```
src/
├── components/     # BoardHeader, Column, TaskCard, TaskDialog
├── hooks/          # useLocalStorage, useTheme
├── lib/            # board.js (regras puras), seed.js (dados de exemplo)
├── styles/         # tokens de design e estilos globais
└── test/           # testes unitários e de integração
```

### Modelo de dados

O estado é **normalizado**: as colunas guardam apenas a ordem dos ids e as
tarefas ficam em um dicionário indexado por id.

```js
{
  columns: [{ id: 'todo', title: 'A fazer', taskIds: ['K3XA9F'] }],
  tasks: {
    K3XA9F: {
      id: 'K3XA9F',
      title: 'Escrever o README',
      description: 'Incluir print da interface.',
      priority: 'media',
      createdAt: '2026-08-03T12:00:00.000Z'
    }
  }
}
```

Mover um cartão vira uma troca de posição em um array de strings, e editar uma
tarefa não obriga a percorrer as colunas.

### Decisões que valem comentar

- **Regras de negócio isoladas em funções puras** (`src/lib/board.js`): todas
  recebem e devolvem um novo quadro, o que deixa a lógica testável sem montar
  componente e evita mutação acidental do estado.
- **`onDragOver` move entre colunas, `onDragEnd` fixa a posição**: é o padrão do
  `@dnd-kit` para múltiplos contêineres e dá o feedback visual durante o arraste.
- **`useDroppable` na coluna inteira**: sem isso, uma coluna vazia não teria
  nenhum alvo para receber o cartão.
- **Validação ao ler o `localStorage`**: dados corrompidos ou de uma versão
  antiga do formato são descartados em vez de quebrar a tela.

## Testes

39 testes cobrindo três níveis:

- **Unitários** (`board.test.js`): criação, edição, exclusão, movimentação entre
  colunas, limites de índice e validação de dados
- **Hook** (`useLocalStorage.test.jsx`): leitura, gravação, JSON inválido e
  rejeição de formato incompatível
- **Integração** (`App.test.jsx`): fluxos reais na interface — criar, editar,
  excluir com desfazer, contadores, troca de tema e persistência

```bash
npm test
```

## Licença

MIT — veja [LICENSE](LICENSE).
