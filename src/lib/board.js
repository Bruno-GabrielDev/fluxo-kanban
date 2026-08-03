/**
 * Regras do quadro em funcoes puras.
 *
 * O estado e normalizado: as colunas guardam apenas a ordem dos ids
 * e as tarefas ficam num dicionario indexado por id. Isso evita
 * duplicar dados e deixa mover/reordenar barato.
 *
 * @typedef {'baixa' | 'media' | 'alta'} Priority
 * @typedef {{ id: string, title: string, description: string, priority: Priority, createdAt: string }} Task
 * @typedef {{ id: string, title: string, taskIds: string[] }} Column
 * @typedef {{ columns: Column[], tasks: Record<string, Task> }} Board
 */

export const PRIORITIES = ['baixa', 'media', 'alta']

export const COLUMN_IDS = ['todo', 'doing', 'done']

/** Gera um id curto e legivel, usado tambem como etiqueta do cartao. */
export function generateId() {
  const random = Math.random().toString(36).slice(2, 6)
  const time = Date.now().toString(36).slice(-3)
  return `${time}${random}`.toUpperCase()
}

/** @returns {Board} */
export function createEmptyBoard() {
  return {
    columns: [
      { id: 'todo', title: 'A fazer', taskIds: [] },
      { id: 'doing', title: 'Em andamento', taskIds: [] },
      { id: 'done', title: 'Concluido', taskIds: [] },
    ],
    tasks: {},
  }
}

/** @returns {Task} */
export function createTask({ title, description = '', priority = 'media' }) {
  return {
    id: generateId(),
    title: title.trim(),
    description: description.trim(),
    priority: PRIORITIES.includes(priority) ? priority : 'media',
    createdAt: new Date().toISOString(),
  }
}

/**
 * Insere uma tarefa no topo da coluna informada.
 * @returns {Board}
 */
export function addTask(board, columnId, task) {
  if (!board.columns.some((column) => column.id === columnId)) return board

  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === columnId ? { ...column, taskIds: [task.id, ...column.taskIds] } : column,
    ),
    tasks: { ...board.tasks, [task.id]: task },
  }
}

/** @returns {Board} */
export function updateTask(board, taskId, patch) {
  const current = board.tasks[taskId]
  if (!current) return board

  const next = { ...current, ...patch }
  if (typeof next.title === 'string') next.title = next.title.trim()
  if (typeof next.description === 'string') next.description = next.description.trim()

  return { ...board, tasks: { ...board.tasks, [taskId]: next } }
}

/** @returns {Board} */
export function removeTask(board, taskId) {
  if (!board.tasks[taskId]) return board

  const tasks = { ...board.tasks }
  delete tasks[taskId]

  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      taskIds: column.taskIds.filter((id) => id !== taskId),
    })),
    tasks,
  }
}

/** Descobre em qual coluna uma tarefa esta. @returns {string | null} */
export function findColumnIdByTask(board, taskId) {
  const column = board.columns.find((item) => item.taskIds.includes(taskId))
  return column ? column.id : null
}

/**
 * Resolve o id que o drag and drop entregou: pode ser o id de uma coluna
 * (quando o ponteiro esta sobre area vazia) ou o id de uma tarefa.
 * @returns {string | null}
 */
export function resolveColumnId(board, dndId) {
  if (dndId == null) return null
  const asColumn = board.columns.find((column) => column.id === dndId)
  if (asColumn) return asColumn.id
  return findColumnIdByTask(board, String(dndId))
}

/** Move (ou reordena) uma tarefa para a posicao indicada. @returns {Board} */
export function moveTask(board, taskId, toColumnId, toIndex) {
  const fromColumnId = findColumnIdByTask(board, taskId)
  const target = board.columns.find((column) => column.id === toColumnId)
  if (!fromColumnId || !target) return board

  const columns = board.columns.map((column) => {
    if (column.id !== fromColumnId) return column
    return { ...column, taskIds: column.taskIds.filter((id) => id !== taskId) }
  })

  return {
    ...board,
    columns: columns.map((column) => {
      if (column.id !== toColumnId) return column
      const taskIds = [...column.taskIds]
      const index = clamp(toIndex ?? taskIds.length, 0, taskIds.length)
      taskIds.splice(index, 0, taskId)
      return { ...column, taskIds }
    }),
  }
}

/** @returns {number} */
export function countTasks(board, columnId) {
  const column = board.columns.find((item) => item.id === columnId)
  return column ? column.taskIds.length : 0
}

/** Percentual de tarefas concluidas, de 0 a 100. @returns {number} */
export function progress(board) {
  const total = Object.keys(board.tasks).length
  if (total === 0) return 0
  return Math.round((countTasks(board, 'done') / total) * 100)
}

/** Valida o formato antes de aceitar dados vindos do localStorage. */
export function isValidBoard(value) {
  if (!value || typeof value !== 'object') return false
  if (!Array.isArray(value.columns) || !value.tasks || typeof value.tasks !== 'object') return false

  return value.columns.every(
    (column) =>
      column &&
      typeof column.id === 'string' &&
      typeof column.title === 'string' &&
      Array.isArray(column.taskIds),
  )
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}
