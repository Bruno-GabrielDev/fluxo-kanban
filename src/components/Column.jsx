import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TaskCard } from './TaskCard.jsx'

/**
 * Uma coluna do quadro. O useDroppable garante que a coluna aceite o
 * cartao mesmo quando esta vazia, situacao em que nao ha item sortable
 * para servir de alvo.
 */
export function Column({ column, tasks, accent, onAddTask, onEditTask, onDeleteTask }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { type: 'column' } })

  return (
    <section
      ref={setNodeRef}
      className="column"
      data-over={isOver}
      style={{ '--column-accent': accent }}
      aria-labelledby={`column-${column.id}`}
    >
      <header className="column__header">
        <span className="column__marker" aria-hidden="true" />
        <h2 className="column__title" id={`column-${column.id}`}>
          {column.title}
        </h2>
        <span className="column__count" aria-label={`${tasks.length} tarefas`}>
          {String(tasks.length).padStart(2, '0')}
        </span>
      </header>

      <SortableContext items={column.taskIds} strategy={verticalListSortingStrategy}>
        <ul className="column__list">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              accent={accent}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
          {tasks.length === 0 && (
            <li className="column__empty">Arraste um cartao para ca ou crie uma tarefa.</li>
          )}
        </ul>
      </SortableContext>

      <button type="button" className="column__add" onClick={() => onAddTask(column.id)}>
        + Nova tarefa em {column.title.toLowerCase()}
      </button>
    </section>
  )
}
