import { describe, expect, it } from 'vitest'
import {
  addTask,
  countTasks,
  createEmptyBoard,
  createTask,
  findColumnIdByTask,
  isValidBoard,
  moveTask,
  progress,
  removeTask,
  resolveColumnId,
  updateTask,
} from '../lib/board.js'

function boardWith(...titles) {
  return titles.reduce(
    (board, title) => addTask(board, 'todo', createTask({ title })),
    createEmptyBoard(),
  )
}

describe('createTask', () => {
  it('remove espacos em volta do titulo e da descricao', () => {
    const task = createTask({ title: '  Estudar dnd-kit  ', description: '  ler a doc  ' })

    expect(task.title).toBe('Estudar dnd-kit')
    expect(task.description).toBe('ler a doc')
  })

  it('cai para prioridade media quando o valor e invalido', () => {
    expect(createTask({ title: 'x', priority: 'urgentissima' }).priority).toBe('media')
  })

  it('gera ids diferentes para tarefas diferentes', () => {
    const ids = new Set(Array.from({ length: 50 }, () => createTask({ title: 'x' }).id))
    expect(ids.size).toBe(50)
  })
})

describe('addTask', () => {
  it('insere a tarefa no topo da coluna', () => {
    const board = boardWith('primeira', 'segunda')
    const column = board.columns.find((item) => item.id === 'todo')

    expect(board.columns.find((c) => c.id === 'todo').taskIds).toHaveLength(2)
    expect(board.tasks[column.taskIds[0]].title).toBe('segunda')
  })

  it('ignora colunas inexistentes', () => {
    const board = createEmptyBoard()
    expect(addTask(board, 'backlog', createTask({ title: 'x' }))).toBe(board)
  })

  it('nao altera o quadro original', () => {
    const board = createEmptyBoard()
    addTask(board, 'todo', createTask({ title: 'x' }))
    expect(countTasks(board, 'todo')).toBe(0)
  })
})

describe('updateTask', () => {
  it('altera apenas os campos informados', () => {
    const board = boardWith('titulo antigo')
    const id = Object.keys(board.tasks)[0]

    const next = updateTask(board, id, { title: 'titulo novo' })

    expect(next.tasks[id].title).toBe('titulo novo')
    expect(next.tasks[id].priority).toBe(board.tasks[id].priority)
  })

  it('devolve o mesmo quadro quando a tarefa nao existe', () => {
    const board = boardWith('a')
    expect(updateTask(board, 'INEXISTENTE', { title: 'b' })).toBe(board)
  })
})

describe('removeTask', () => {
  it('tira a tarefa do dicionario e da coluna', () => {
    const board = boardWith('a', 'b')
    const id = board.columns[0].taskIds[0]

    const next = removeTask(board, id)

    expect(next.tasks[id]).toBeUndefined()
    expect(next.columns[0].taskIds).not.toContain(id)
    expect(countTasks(next, 'todo')).toBe(1)
  })
})

describe('moveTask', () => {
  it('move a tarefa entre colunas na posicao pedida', () => {
    const board = boardWith('a')
    const id = board.columns[0].taskIds[0]

    const next = moveTask(board, id, 'doing', 0)

    expect(findColumnIdByTask(next, id)).toBe('doing')
    expect(countTasks(next, 'todo')).toBe(0)
  })

  it('reordena dentro da propria coluna', () => {
    const board = boardWith('a', 'b', 'c')
    const [first, , third] = board.columns[0].taskIds

    const next = moveTask(board, third, 'todo', 0)

    expect(next.columns[0].taskIds[0]).toBe(third)
    expect(next.columns[0].taskIds).toContain(first)
    expect(next.columns[0].taskIds).toHaveLength(3)
  })

  it('limita o indice ao tamanho da coluna de destino', () => {
    const board = boardWith('a')
    const id = board.columns[0].taskIds[0]

    const next = moveTask(board, id, 'done', 99)

    expect(next.columns.find((c) => c.id === 'done').taskIds).toEqual([id])
  })

  it('ignora colunas de destino desconhecidas', () => {
    const board = boardWith('a')
    const id = board.columns[0].taskIds[0]
    expect(moveTask(board, id, 'arquivado', 0)).toBe(board)
  })
})

describe('resolveColumnId', () => {
  it('aceita o id de uma coluna', () => {
    expect(resolveColumnId(createEmptyBoard(), 'doing')).toBe('doing')
  })

  it('aceita o id de uma tarefa e devolve a coluna dela', () => {
    const board = boardWith('a')
    const id = board.columns[0].taskIds[0]
    expect(resolveColumnId(board, id)).toBe('todo')
  })

  it('devolve null para ids desconhecidos', () => {
    expect(resolveColumnId(createEmptyBoard(), 'nada')).toBeNull()
  })
})

describe('progress', () => {
  it('e zero em um quadro vazio', () => {
    expect(progress(createEmptyBoard())).toBe(0)
  })

  it('conta a proporcao de tarefas concluidas', () => {
    const board = boardWith('a', 'b')
    const id = board.columns[0].taskIds[0]

    expect(progress(moveTask(board, id, 'done', 0))).toBe(50)
  })
})

describe('isValidBoard', () => {
  it('aceita um quadro bem formado', () => {
    expect(isValidBoard(createEmptyBoard())).toBe(true)
  })

  it.each([null, 'texto', 42, {}, { columns: [{}], tasks: {} }])(
    'rejeita dados corrompidos: %s',
    (value) => {
      expect(isValidBoard(value)).toBe(false)
    },
  )
})
