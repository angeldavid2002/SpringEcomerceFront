import { useState } from 'react'
import { ImageOff, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/toast'

/** Límites del backend (application.properties: app.storage.b2). */
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'

interface ImageUploadFieldProps {
  /** `id` del input de archivo y de su etiqueta. */
  id: string
  label: string
  /** Imagen mostrada: previsualización del archivo o la imagen guardada. */
  currentImage: string | null
  /** Notifica el archivo válido elegido; los inválidos se descartan con aviso. */
  onFileChange: (file: File) => void
  /** Solo en edición: borra la imagen guardada en el bucket. */
  onRemove?: () => void
  removeDisabled?: boolean
}

/** Validación del archivo: primero el tipo, luego el tamaño (mensajes del diálogo). */
const rejectFile = (file: File): string | null => {
  if (!IMAGE_ACCEPT.split(',').includes(file.type)) {
    return 'Formato no admitido'
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return 'Imagen demasiado grande'
  }
  return null
}

/**
 * Campo de imagen común a los diálogos de producto y categoría: previsualización,
 * selector de archivo con validación de tipo y tamaño, indicador del archivo
 * elegido y botón opcional de «Quitar imagen».
 */
export const ImageUploadField = ({
  id,
  label,
  currentImage,
  onFileChange,
  onRemove,
  removeDisabled,
}: ImageUploadFieldProps) => {
  const { error: toastError } = useToast()
  const [pickedName, setPickedName] = useState<string | null>(null)

  const pick = (file: File | null | undefined) => {
    if (!file) return
    const rejection = rejectFile(file)
    if (rejection === 'Formato no admitido') {
      toastError('Formato no admitido', 'Usa JPEG, PNG, WEBP o GIF.')
      return
    }
    if (rejection === 'Imagen demasiado grande') {
      toastError('Imagen demasiado grande', 'El tamaño máximo es 5 MB.')
      return
    }
    setPickedName(file.name)
    onFileChange(file)
  }

  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {onRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onRemove}
            disabled={removeDisabled}
          >
            <Trash2 className="size-4" />
            Quitar imagen
          </Button>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <div className="size-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
          {currentImage ? (
            <img src={currentImage} alt="" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-5" aria-hidden />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <Input
            id={id}
            type="file"
            accept={IMAGE_ACCEPT}
            className="text-sm"
            onChange={(event) => pick(event.target.files?.[0] ?? null)}
          />
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, WEBP o GIF. Máximo 5 MB.
          </p>
        </div>
      </div>

      {pickedName ? (
        <p className="flex items-center gap-1.5 text-xs text-accent-foreground">
          <Upload className="size-3.5" />
          {pickedName}
        </p>
      ) : null}
    </div>
  )
}