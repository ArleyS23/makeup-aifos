import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('PEGA_AQUI') &&
  !supabaseAnonKey.includes('PEGA_AQUI'),
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

const loadImageSource = async (file) => {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        dispose: () => bitmap.close(),
      }
    } catch {
      // Fall back to an object URL if the browser cannot decode this file as a bitmap.
    }
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'))
      image.src = objectUrl
    })
    return {
      image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      dispose: () => URL.revokeObjectURL(objectUrl),
    }
  } catch (error) {
    URL.revokeObjectURL(objectUrl)
    throw error
  }
}

const compressImage = async (file) => {
  const source = await loadImageSource(file)
  try {
    const scale = Math.min(1, 1200 / source.width)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(source.width * scale))
    canvas.height = Math.max(1, Math.round(source.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No se pudo preparar la imagen para subir.')
    context.drawImage(source.image, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new Error('No se pudo comprimir la imagen seleccionada.')
    return new File([blob], 'imagen.jpg', { type: 'image/jpeg', lastModified: Date.now() })
  } finally {
    source.dispose()
  }
}

export const subirImagenStorage = async (file, carpeta = 'productos') => {
  if (!file || typeof file.type !== 'string' || !file.type.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido.')
  }
  if (!supabase) {
    throw new Error('Supabase no está configurado.')
  }

  const archivoFinal = await compressImage(file)
  const folder = carpeta.split('/').filter(Boolean).map((part) => part.replace(/[^\w-]/g, '-')).join('/') || 'productos'
  const ruta = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const { error: uploadError } = await supabase.storage
    .from('imagenes-aifos')
    .upload(ruta, archivoFinal, { upsert: true })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('imagenes-aifos').getPublicUrl(ruta)
  if (!data?.publicUrl) throw new Error('Supabase no devolvió la URL pública de la imagen.')
  return data.publicUrl
}
