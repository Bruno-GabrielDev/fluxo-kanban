import { addTask, createEmptyBoard, createTask } from './board.js'

/** Quadro de exemplo mostrado no primeiro acesso, para a tela nao abrir vazia. */
export function createSeedBoard() {
  const items = [
    ['todo', { title: 'Escrever o README do projeto', description: 'Incluir print da interface e passo a passo de instalacao.', priority: 'media' }],
    ['todo', { title: 'Revisar contraste no tema claro', description: 'Checar os textos secundarios em fundo branco.', priority: 'baixa' }],
    ['doing', { title: 'Implementar arrastar e soltar', description: 'Mover cartoes entre colunas e reordenar dentro da coluna.', priority: 'alta' }],
    ['done', { title: 'Definir o modelo de dados', description: 'Estado normalizado: colunas guardam ids, tarefas ficam num dicionario.', priority: 'media' }],
  ]

  return items.reduce((board, [columnId, data]) => addTask(board, columnId, createTask(data)), createEmptyBoard())
}
