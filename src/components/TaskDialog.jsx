import { useEffect, useRef, useState } from 'react'
import { PRIORITIES } from '../lib/board.js'

/**
 * Modal usado tanto para criar quanto para editar uma tarefa.
 * Fecha com Esc e devolve o foco para o campo de titulo ao abrir.
 */
export function TaskDialog({ mode, task, onSubmit, onClose }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'media')
  const [error, setError] = useState('')
  const titleRef = useRef(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Escreva um titulo para a tarefa.')
      titleRef.current?.focus()
      return
    }
    onSubmit({ title, description, priority })
  }

  const heading = mode === 'edit' ? 'Editar tarefa' : 'Nova tarefa'

  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <h2 className="dialog__title" id="dialog-title">
          {heading}
        </h2>

        <div className="field">
          <label className="field__label" htmlFor="task-title">
            Titulo
          </label>
          <input
            id="task-title"
            ref={titleRef}
            className="field__control"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (error) setError('')
            }}
            placeholder="Ex.: revisar o layout do quadro"
          />
          {error && <span className="field__error">{error}</span>}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="task-description">
            Detalhes
          </label>
          <textarea
            id="task-description"
            className="field__control"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Opcional: contexto, criterio de pronto, links."
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="task-priority">
            Prioridade
          </label>
          <select
            id="task-priority"
            className="field__control"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="dialog__footer">
          <button type="button" className="button" data-variant="ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="button" data-variant="primary" onClick={handleSubmit}>
            {mode === 'edit' ? 'Salvar alteracoes' : 'Criar tarefa'}
          </button>
        </div>
      </div>
    </div>
  )
}
