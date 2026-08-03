import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Estado sincronizado com o localStorage.
 *
 * @param {string} key chave usada no armazenamento
 * @param {*} initialValue valor usado quando nao ha nada salvo
 * @param {(value: unknown) => boolean} [validate] rejeita dados corrompidos
 */
export function useLocalStorage(key, initialValue, validate) {
  const [value, setValue] = useState(() => read(key, initialValue, validate))
  const keyRef = useRef(key)

  useEffect(() => {
    keyRef.current = key
  }, [key])

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Modo privativo ou cota estourada: o app segue funcionando em memoria.
    }
  }, [key, value])

  const reset = useCallback((nextValue) => {
    setValue(nextValue)
    try {
      window.localStorage.removeItem(keyRef.current)
    } catch {
      // sem acao necessaria
    }
  }, [])

  return [value, setValue, reset]
}

function read(key, fallback, validate) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback

    const parsed = JSON.parse(raw)
    if (validate && !validate(parsed)) return fallback
    return parsed
  } catch {
    return fallback
  }
}
