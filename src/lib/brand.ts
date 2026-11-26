/** Nombre de la tienda configurable por entorno. */
export const APP_NAME =
  (import.meta.env.VITE_APP_NAME as string | undefined) || 'Tienda'