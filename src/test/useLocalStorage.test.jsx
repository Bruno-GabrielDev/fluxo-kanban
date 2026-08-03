import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

describe('useLocalStorage', () => {
  it('usa o valor inicial quando nao ha nada salvo', () => {
    const { result } = renderHook(() => useLocalStorage('chave', { contador: 0 }))
    expect(result.current[0]).toEqual({ contador: 0 })
  })

  it('grava as alteracoes no armazenamento do navegador', () => {
    const { result } = renderHook(() => useLocalStorage('chave', 0))

    act(() => result.current[1](7))

    expect(result.current[0]).toBe(7)
    expect(JSON.parse(window.localStorage.getItem('chave'))).toBe(7)
  })

  it('recupera o valor salvo em uma nova montagem', () => {
    window.localStorage.setItem('chave', JSON.stringify('salvo'))

    const { result } = renderHook(() => useLocalStorage('chave', 'padrao'))

    expect(result.current[0]).toBe('salvo')
  })

  it('descarta json invalido e volta para o valor inicial', () => {
    window.localStorage.setItem('chave', '{ isso nao e json')

    const { result } = renderHook(() => useLocalStorage('chave', 'padrao'))

    expect(result.current[0]).toBe('padrao')
  })

  it('descarta dados que nao passam na validacao', () => {
    window.localStorage.setItem('chave', JSON.stringify({ formato: 'antigo' }))

    const { result } = renderHook(() =>
      useLocalStorage('chave', 'padrao', (value) => typeof value === 'string'),
    )

    expect(result.current[0]).toBe('padrao')
  })

  it('limpa a chave ao redefinir o valor', () => {
    const { result } = renderHook(() => useLocalStorage('chave', 'a'))

    act(() => result.current[2]('novo'))

    expect(result.current[0]).toBe('novo')
  })
})
