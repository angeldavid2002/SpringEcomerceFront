import type { ElementType, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType
}

/** Contenedor de ancho y padding consistentes en toda la app. */
export const Container = ({ as: Comp = 'div', className, ...props }: ContainerProps) => (
  <Comp className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...props} />
)