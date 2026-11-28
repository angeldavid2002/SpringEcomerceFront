import { describe, expect, it } from 'vitest'
import { categoriesApi } from './categories-api'

/**
 * Verifica el contrato de `multipart/form-data` que esperan los endpoints
 * `POST /categories` y `PUT /categories/{id}` del backend (campos por
 * `@RequestParam` y archivo por `@RequestPart("image")`), y que el borrado
 * de imagen apunta a `DELETE /categories/{id}/image`.
 */
const capture = async (call: (api: typeof categoriesApi) => Promise<unknown>) => {
  let captured: RequestInit | undefined
  const original = globalThis.fetch
  globalThis.fetch = Object.assign(
    (_input: RequestInfo | URL, init?: RequestInit) => {
      captured = init
      return Promise.resolve(new Response('{}', { status: 200 }))
    },
    { preconnect: () => {} },
  ) as unknown as typeof globalThis.fetch
  try {
    await call(categoriesApi)
  } finally {
    globalThis.fetch = original
  }

  if (!captured?.body) throw new Error('la petición no tiene cuerpo')
  return { init: captured, body: captured.body as FormData }
}

describe('categoriesApi · subida de imagen', () => {
  it('crea la categoría con nombre, descripción y archivo', async () => {
    const file = new File(['x'], 'foto.png', { type: 'image/png' })
    const { body, init } = await capture((api) =>
      api.createWithImage({ name: 'Deportes', description: 'Ropa deportiva', image: file }),
    )

    expect(init.method).toBe('POST')
    expect(body.get('name')).toBe('Deportes')
    expect(body.get('description')).toBe('Ropa deportiva')
    expect(body.get('image')).toBe(file)
    // Crear no lleva `active`: el backend lo activa por defecto.
    expect(body.has('active')).toBe(false)
  })

  it('actualiza incluyendo el estado activo', async () => {
    const { body, init } = await capture((api) =>
      api.updateWithImage(7, { name: 'Ropa', description: '', image: null, active: false }),
    )

    expect(init.method).toBe('PUT')
    expect(body.get('name')).toBe('Ropa')
    expect(body.get('active')).toBe('false')
    expect(body.has('image')).toBe(false)
    expect(body.has('description')).toBe(false)
  })

  it('no fija Content-Type manual (el navegador añade el boundary)', async () => {
    const { init } = await capture((api) => api.createWithImage({ name: 'X', image: null }))

    const headers = new Headers(init.headers as HeadersInit)
    expect(headers.get('accept')).toContain('application/json')
    expect(headers.get('content-type')).toBeNull()
  })

  it('borra solo la imagen contra /categories/{id}/image', async () => {
    let url = ''
    const original = globalThis.fetch
    globalThis.fetch = Object.assign(
      (input: RequestInfo | URL) => {
        url = String(input)
        return Promise.resolve(new Response(null, { status: 204 }))
      },
      { preconnect: () => {} },
    ) as unknown as typeof globalThis.fetch
    try {
      await categoriesApi.removeImage(7)
    } finally {
      globalThis.fetch = original
    }

    expect(url).toContain('/categories/7/image')
  })
})