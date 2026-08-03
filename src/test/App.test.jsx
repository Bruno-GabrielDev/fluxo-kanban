import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../App.jsx'

function columnOf(name) {
  return screen.getByRole('region', { name })
}

describe('quadro Fluxo', () => {
  it('mostra as tres colunas e o quadro de exemplo', () => {
    render(<App />)

    expect(columnOf('A fazer')).toBeInTheDocument()
    expect(columnOf('Em andamento')).toBeInTheDocument()
    expect(columnOf('Concluido')).toBeInTheDocument()
    expect(screen.getByText('Implementar arrastar e soltar')).toBeInTheDocument()
  })

  it('cria uma tarefa na coluna escolhida', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(within(columnOf('Em andamento')).getByRole('button', { name: /nova tarefa/i }))
    await user.type(screen.getByLabelText('Titulo'), 'Escrever os testes')
    await user.click(screen.getByRole('button', { name: 'Criar tarefa' }))

    expect(within(columnOf('Em andamento')).getByText('Escrever os testes')).toBeInTheDocument()
  })

  it('nao cria tarefa sem titulo e avisa o que falta', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(within(columnOf('A fazer')).getByRole('button', { name: /nova tarefa/i }))
    await user.click(screen.getByRole('button', { name: 'Criar tarefa' }))

    expect(screen.getByText('Escreva um titulo para a tarefa.')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('edita o titulo de uma tarefa existente', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar Escrever o README do projeto' }))
    await user.clear(screen.getByLabelText('Titulo'))
    await user.type(screen.getByLabelText('Titulo'), 'Escrever o README com prints')
    await user.click(screen.getByRole('button', { name: 'Salvar alteracoes' }))

    expect(screen.getByText('Escrever o README com prints')).toBeInTheDocument()
    expect(screen.queryByText('Escrever o README do projeto')).not.toBeInTheDocument()
  })

  it('exclui uma tarefa e permite desfazer', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Excluir Implementar arrastar e soltar' }))
    expect(screen.queryByText('Implementar arrastar e soltar')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(screen.getByText('Implementar arrastar e soltar')).toBeInTheDocument()
  })

  it('atualiza o contador da coluna ao criar uma tarefa', async () => {
    const user = userEvent.setup()
    render(<App />)

    const coluna = columnOf('A fazer')
    expect(within(coluna).getByLabelText('2 tarefas')).toBeInTheDocument()

    await user.click(within(coluna).getByRole('button', { name: /nova tarefa/i }))
    await user.type(screen.getByLabelText('Titulo'), 'Mais uma')
    await user.click(screen.getByRole('button', { name: 'Criar tarefa' }))

    expect(within(columnOf('A fazer')).getByLabelText('3 tarefas')).toBeInTheDocument()
  })

  it('alterna entre tema escuro e claro', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(document.documentElement.dataset.theme).toBe('dark')

    await user.click(screen.getByRole('button', { name: 'Usar tema claro' }))

    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('mantem as tarefas depois de recarregar a pagina', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    await user.click(within(columnOf('Concluido')).getByRole('button', { name: /nova tarefa/i }))
    await user.type(screen.getByLabelText('Titulo'), 'Tarefa persistida')
    await user.click(screen.getByRole('button', { name: 'Criar tarefa' }))
    unmount()

    render(<App />)

    expect(screen.getByText('Tarefa persistida')).toBeInTheDocument()
  })

  it('fecha o formulario com a tecla Esc', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(within(columnOf('A fazer')).getByRole('button', { name: /nova tarefa/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
