import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

/**
 * Cartao arrastavel. Os botoes param a propagacao do ponteiro para que
 * clicar em "Editar" nao inicie um arraste.
 */
export function TaskCard({ task, accent, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task' },
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    '--column-accent': accent,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="card"
      data-dragging={isDragging}
      {...attributes}
      {...listeners}
    >
      <TaskCardBody task={task} onEdit={onEdit} onDelete={onDelete} />
    </li>
  )
}

/** Copia estatica exibida sob o cursor durante o arraste. */
export function TaskCardPreview({ task, accent }) {
  return (
    <div className="card" data-overlay="true" style={{ '--column-accent': accent }}>
      <TaskCardBody task={task} />
    </div>
  )
}

function TaskCardBody({ task, onEdit, onDelete }) {
  const stopDrag = (event) => event.stopPropagation()

  return (
    <>
      <div className="card__top">
        <span className="card__id">#{task.id}</span>
        <span className="card__priority" data-priority={task.priority}>
          {task.priority}
        </span>
      </div>

      <h3 className="card__title">{task.title}</h3>
      {task.description && <p className="card__description">{task.description}</p>}

      {onEdit && onDelete && (
        <div className="card__actions">
          <button
            type="button"
            className="card__action"
            aria-label={`Editar ${task.title}`}
            onPointerDown={stopDrag}
            onClick={() => onEdit(task)}
          >
            Editar
          </button>
          <button
            type="button"
            className="card__action"
            data-variant="danger"
            aria-label={`Excluir ${task.title}`}
            onPointerDown={stopDrag}
            onClick={() => onDelete(task)}
          >
            Excluir
          </button>
        </div>
      )}
    </>
  )
}
