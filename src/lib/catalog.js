import { productosIniciales } from '../data/productos.js'

const initialStockByCategory = {
  'Kits & Combos': 5,
  'Cuidado Facial': 8,
  'Velos & Mascarillas': 20,
  'Parches Antiacné': 10,
  Accesorios: 12,
}

const safeImageUrl = (value) => (
  typeof value === 'string' && !/^(data|blob):/i.test(value) ? value : undefined
)

export const categories = [
  'Todos',
  'Kits & Combos',
  'Velos & Mascarillas',
  'Cuidado Facial',
  'Accesorios',
  'Parches Antiacné',
]

export const normalizeProduct = (product) => {
  const category = product.category === 'Accesorios & Gemas' ? 'Accesorios' : product.category
  const parsedStock = Number(product.stock)
  return {
    ...product,
    category,
    stock: Number.isFinite(parsedStock)
      ? Math.max(0, Math.floor(parsedStock))
      : (initialStockByCategory[category] || 5),
  }
}

export const defaultProducts = productosIniciales.map((product) => normalizeProduct({
  id: product.id,
  name: product.nombre,
  brand: product.marca,
  category: product.categoria,
  price: product.precio,
  unitPrice: product.precioUnidadTotal,
  description: product.descripcion,
  detail: product.descripcion,
  stock: product.stock,
  imageUrl: product.imagen === '/logo.png' ? undefined : safeImageUrl(product.imagen),
  items: product.items?.map((item) => ({
    name: item.nombre,
    comboPrice: item.precioCombo,
    unitPrice: item.precioUnidad,
    imageUrl: safeImageUrl(item.imagen),
  })),
  savings: product.ahorro,
  visual: 'purple',
  badge: product.categoria === 'Kits & Combos' ? 'Combo' : 'Disponible',
}))

export const toDatabaseProduct = (product) => ({
  id: product.id,
  nombre: product.name,
  marca: product.brand,
  categoria: product.category,
  precio: Number(product.price),
  precio_unidad_total: product.unitPrice == null ? null : Number(product.unitPrice),
  ahorro: product.savings == null ? null : Number(product.savings),
  descripcion: product.description,
  items: product.items?.map((item) => ({
    nombre: item.name,
    precioCombo: item.comboPrice,
    precioUnidad: item.unitPrice,
    imagen: safeImageUrl(item.imageUrl) || null,
  })) ?? null,
  stock: Number(product.stock),
  imagen: safeImageUrl(product.imageUrl) || null,
})

export const fromDatabaseProduct = (row) => normalizeProduct({
  id: row.id,
  name: row.nombre,
  brand: row.marca,
  category: row.categoria,
  price: Number(row.precio),
  unitPrice: row.precio_unidad_total == null ? undefined : Number(row.precio_unidad_total),
  savings: row.ahorro == null ? undefined : Number(row.ahorro),
  description: row.descripcion || '',
  detail: row.descripcion || '',
  items: Array.isArray(row.items) ? row.items.map((item) => ({
    name: item.nombre ?? item.name,
    comboPrice: Number(item.precioCombo ?? item.comboPrice),
    unitPrice: Number(item.precioUnidad ?? item.unitPrice),
    imageUrl: safeImageUrl(item.imagen ?? item.imageUrl),
  })) : undefined,
  stock: row.stock,
  imageUrl: row.imagen === '/logo.png' ? undefined : safeImageUrl(row.imagen),
  visual: 'purple',
  badge: row.categoria === 'Kits & Combos' ? 'Combo' : 'Disponible',
})
