import { countTasks, progress } from '../lib/board.js'

/**
 * Cabecalho do quadro. A trilha mostra, em proporcao, quanto do trabalho
 * esta parado, em andamento e concluido, sem precisar contar cartao.
 */
export function BoardHeader({ board, accents, theme, onToggleTheme, onReset }) {
  const total = Object.keys(board.tasks).length
  const done = progress(board)

  return (
    <>
      <header className="header">
        <div className="header__brand">
          <h1 className="header__title">Fluxo</h1>
          <span className="header__subtitle">
            {total} {total === 1 ? 'tarefa' : 'tarefas'} · {done}% concluido
          </span>
        </div>

        <div className="header__actions">
          <button type="button" className="button" data-variant="ghost" onClick={onReset}>
            Restaurar exemplo
          </button>
          <button
            type="button"
            className="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
          >
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
        </div>
      </header>

      <div className="flowbar">
        <div
          className="flowbar__track"
          role="img"
          aria-label={`Distribuicao do trabalho: ${done}% concluido`}
        >
          {board.columns.map((column) => (
            <span
              key={column.id}
              className="flowbar__segment"
              data-column={column.id}
              style={{ flexGrow: Math.max(countTasks(board, column.id), 0.15) }}
            />
          ))}
        </div>

        <div className="flowbar__legend">
          {board.columns.map((column) => (
            <span key={column.id} className="flowbar__legend-item">
              <span className="flowbar__dot" style={{ background: accents[column.id] }} />
              {column.title} · {countTasks(board, column.id)}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
