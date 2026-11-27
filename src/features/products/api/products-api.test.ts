import { describe, expect, it } from 'vitest'
import { productsApi } from './products-api'

/**
 * Verifica el contrato de `multipart/form-data` que esperan los endpoints
 * `POST /products` y `PUT /products/{id}` del backend (campos por
 * `@RequestParam` y archivo por `@RequestPart("image")`).
 */
describe('productsApi · subida de imagen', () => {
  const readForm = (init: RequestInit) => {
    if (!(init.body instanceof FormData)) throw new Error('el cuerpo no es FormData')
    return init.body
  }

  const capture = async (path: string, method: string, body: unknown) => {
    let captured: RequestInit | undefined
    const original = globalThis.fetch
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
      captured = init
      return Promise.resolve(new Response('{}', { status: 200 }))
    }) as typeof fetch
    try {
      await productsApi.createWithImage(body as never)
    } finally {
      globalThis.fetch = original
    }
    expect(captured?.method).toBe(method)
    expect(String(captured?.headers?.['accept'] ?? 'application/json')).toContain(
      'application/json',
    )
    // Sin Content-Type manual: el navegador añade el boundary automáticamente.
    expect(captured?.headers?.['content-type']).toBeUndefined()
    return readForm(captured as RequestInit)
  }

  it('envía los campos obligatorios como partes del formulario', async () => {
    const form = await capture('/products', 'POST', {
      name: 'Producto con imagen',
      description: 'desc',
      price: 123.45,
      categoryId: 7,
    })

    expect(form.get('name')).toBe('Producto con imagen')
    expect(form.get('description')).toBe('desc')
    expect(form.get('price')).toBe('123.45')
    expect(form.get('categoryId')).toBe('7')
    // Sin archivo ni URL: no se añaden esas partes.
    expect(form.has('image')).toBe(false)
    expect(form.has('imageUrl')).toBe(false)
  })

  it('incluye el archivo y la URL solo cuando vienen', async () => {
    const file = new File(['x'], 'foto.png', { type: 'image/png' })
    const form = await capture('/products', 'POST', {
      name: 'P',
      price: 1,
      categoryId: 7,
      imageUrl: 'https://ejemplo.com/foto.png',
      image: file,
    })

    expect(form.get('image')).toBe(file)
    expect(form.get('imageUrl')).toBe('https://ejemplo.com/foto.png')
  })

  it('omite la descripción vacía', async () => {
    const form = await capture('/products', 'POST', {
      name: 'P',
      description: '',
      price: 1,
      categoryId: 7,
    })
    expect(form.has('description')).toBe(false)
  })
})