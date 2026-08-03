import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

import { BoardHeader } from './components/BoardHeader.jsx'
import { Column } from './components/Column.jsx'
import { TaskCardPreview } from './components/TaskCard.jsx'
import { TaskDialog } from './components/TaskDialog.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useTheme } from './hooks/useTheme.js'
import { createSeedBoard } from './lib/seed.js'
import {
  addTask,
  createTask,
  isValidBoard,
  moveTask,
  removeTask,
  resolveColumnId,
  updateTask,
} from './lib/board.js'

const STORAGE_KEY = 'fluxo.board'
const UNDO_TIMEOUT = 6000

const ACCENTS = {
  todo: 'var(--col-todo)',
  doing: 'var(--col-doing)',
  done: 'var(--col-done)',
}

export default function App() {
  const [board, setBoard, resetBoard] = useLocalStorage(STORAGE_KEY, createSeedBoard(), isValidBoard)
  const { theme, toggleTheme } = useTheme()

  const [activeId, setActiveId] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [undo, setUndo] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useEffect(() => {
    if (!undo) return undefined
    const timer = setTimeout(() => setUndo(null), UNDO_TIMEOUT)
    return () => clearTimeout(timer)
  }, [undo])

  const activeTask = activeId ? board.tasks[activeId] : null
  const activeAccent = activeId ? ACCENTS[resolveColumnId(board, activeId)] : undefined

  const tasksByColumn = useMemo(() => {
    const map = {}
    for (const column of board.columns) {
      map[column.id] = column.taskIds.map((id) => board.tasks[id]).filter(Boolean)
    }
    return map
  }, [board])

  /* ----------------------------- arrastar ----------------------------- */

  const handleDragStart = ({ active }) => setActiveId(String(active.id))

  const handleDragOver = ({ active, over }) => {
    if (!over) return
    const activeId = String(active.id)
    const overId = String(over.id)

    setBoard((current) => {
      const from = resolveColumnId(current, activeId)
      const to = resolveColumnId(current, overId)
      if (!from || !to || from === to) return current

      const target = current.columns.find((column) => column.id === to)
      const overIndex = target.taskIds.indexOf(overId)
      return moveTask(current, activeId, to, overIndex >= 0 ? overIndex : target.taskIds.length)
    })
  }

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    setBoard((current) => {
      const to = resolveColumnId(current, overId)
      if (!to) return current

      const target = current.columns.find((column) => column.id === to)
      const overIndex = target.taskIds.indexOf(overId)
      return moveTask(current, activeId, to, overIndex >= 0 ? overIndex : target.taskIds.length)
    })
  }

  /* ------------------------------ tarefas ----------------------------- */

  const handleSubmitDialog = (values) => {
    if (dialog.mode === 'edit') {
      setBoard((current) => updateTask(current, dialog.task.id, values))
    } else {
      setBoard((current) => addTask(current, dialog.columnId, createTask(values)))
    }
    setDialog(null)
  }

  const handleDeleteTask = (task) => {
    setUndo({ board, message: `Tarefa "${task.title}" excluida.` })
    setBoard((current) => removeTask(current, task.id))
  }

  const handleUndo = () => {
    if (!undo) return
    setBoard(undo.board)
    setUndo(null)
  }

  const handleReset = () => {
    setUndo({ board, message: 'Quadro restaurado para o exemplo.' })
    resetBoard(createSeedBoard())
  }

  return (
    <div className="app">
      <BoardHeader
        board={board}
        accents={ACCENTS}
        theme={theme}
        onToggleTheme={toggleTheme}
        onReset={handleReset}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <main className="board">
          {board.columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              tasks={tasksByColumn[column.id] ?? []}
              accent={ACCENTS[column.id]}
              onAddTask={(columnId) => setDialog({ mode: 'create', columnId })}
              onEditTask={(task) => setDialog({ mode: 'edit', task })}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </main>

        <DragOverlay>
          {activeTask ? <TaskCardPreview task={activeTask} accent={activeAccent} /> : null}
        </DragOverlay>
      </DndContext>

      {dialog && (
        <TaskDialog
          mode={dialog.mode}
          task={dialog.task}
          onSubmit={handleSubmitDialog}
          onClose={() => setDialog(null)}
        />
      )}

      {undo && (
        <div className="snackbar" role="status">
          <span>{undo.message}</span>
          <button type="button" className="button" data-variant="ghost" onClick={handleUndo}>
            Desfazer
          </button>
        </div>
      )}
    </div>
  )
}
