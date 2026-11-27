import { describe, expect, it } from 'vitest'
import { productsApi } from './products-api'

/**
 * Verifica el contrato de `multipart/form-data` que esperan los endpoints
 * `POST /products` y `PUT /products/{id}` del backend (campos por
 * `@RequestParam` y archivo por `@RequestPart("image")`).
 */
const readHeaders = (init: RequestInit): Headers =>
  new Headers(init.headers as HeadersInit)

const capture = async (body: unknown) => {
  let captured: RequestInit | undefined
  const original = globalThis.fetch
  // `vi.stubGlobal` tiparía mejor, pero devtools de Vite ya mockea `fetch`.
  globalThis.fetch = Object.assign(
    (_input: RequestInfo | URL, init?: RequestInit) => {
      captured = init
      return Promise.resolve(new Response('{}', { status: 200 }))
    },
    { preconnect: () => {} },
  ) as unknown as typeof globalThis.fetch
  try {
    await productsApi.createWithImage(body as never)
  } finally {
    globalThis.fetch = original
  }

  if (!(captured?.body instanceof FormData)) {
    throw new Error('el cuerpo de la petición no es FormData')
  }

  return { method: captured.method, headers: readHeaders(captured), body: captured.body }
}

describe('productsApi · subida de imagen', () => {
  it('envía los campos obligatorios como partes del formulario', async () => {
    const { body } = await capture({
      name: 'Producto con imagen',
      description: 'desc',
      price: 123.45,
      categoryId: 7,
    })

    expect(body.get('name')).toBe('Producto con imagen')
    expect(body.get('description')).toBe('desc')
    expect(body.get('price')).toBe('123.45')
    expect(body.get('categoryId')).toBe('7')
    // Sin archivo ni URL: no se añaden esas partes.
    expect(body.has('image')).toBe(false)
    expect(body.has('imageUrl')).toBe(false)
  })

  it('incluye el archivo y la URL solo cuando vienen', async () => {
    const file = new File(['x'], 'foto.png', { type: 'image/png' })
    const { body } = await capture({
      name: 'P',
      price: 1,
      categoryId: 7,
      imageUrl: 'https://ejemplo.com/foto.png',
      image: file,
    })

    expect(body.get('image')).toBe(file)
    expect(body.get('imageUrl')).toBe('https://ejemplo.com/foto.png')
  })

  it('omite la descripción vacía', async () => {
    const { body } = await capture({
      name: 'P',
      description: '',
      price: 1,
      categoryId: 7,
    })
    expect(body.has('description')).toBe(false)
  })

  it('no fija Content-Type manual (el navegador añade el boundary)', async () => {
    const { method, headers } = await capture({
      name: 'P',
      price: 1,
      categoryId: 7,
    })

    expect(method).toBe('POST')
    expect(headers.get('accept')).toContain('application/json')
    expect(headers.get('content-type')).toBeNull()
  })
})