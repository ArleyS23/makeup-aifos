import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  Camera,
  CreditCard,
  LockKeyhole,
  Minus,
  PackageOpen,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import './App.css'
import { productosIniciales } from './data/productos.js'
import { isSupabaseConfigured, supabase } from './lib/supabase.js'

const categories = [
  'Todos',
  'Kits & Combos',
  'Velos & Mascarillas',
  'Cuidado Facial',
  'Accesorios',
  'Parches Antiacné',
]

const legacyCatalogSeed = [
  { id: 'arroz', name: 'Kit de Arroz', brand: 'Bioaqua', category: 'Kits & Combos', price: 49000, unitPrice: 56000, description: 'Rutina iluminadora completa', detail: 'Limpia, hidrata y ayuda a unificar el tono de tu piel.', visual: 'rice', badge: 'Bestseller' },
  { id: 'centella', name: 'Kit de Centella Asiática', brand: 'Bioaqua', category: 'Kits & Combos', price: 37500, unitPrice: 43500, description: 'Calma y repara tu piel', detail: 'Una rutina suave para pieles sensibles o con rojeces.', visual: 'leaf', badge: 'fresh' },
  { id: 'vitamina-c', name: 'Kit de Vitamina C', brand: 'Bioaqua', category: 'Kits & Combos', price: 25000, unitPrice: 29500, description: 'Glow y luminosidad', detail: 'Dale a tu rostro un aspecto más radiante y descansado.', visual: 'orange', badge: 'Bestseller' },
  { id: 'hialuronico', name: 'Kit de Ácido Hialurónico', brand: 'Bioaqua', category: 'Kits & Combos', price: 44500, unitPrice: 51500, description: 'Hidratación intensa', detail: 'Repone la hidratación y deja la piel suave y jugosa.', visual: 'blue', badge: 'cool' },
  { id: 'retinol', name: 'Kit de Retinol', brand: 'Bioaqua', category: 'Kits & Combos', price: 39500, unitPrice: 45500, description: 'Rutina antiedad', detail: 'Una rutina de cuidado nocturno para una piel renovada.', visual: 'purple', badge: 'Nuevo' },
  { id: 'protector', name: 'Protector Solar', brand: 'Bioaqua', category: 'Cuidado Facial', price: 25000, description: 'Protección diaria SPF 50+', detail: 'Protege tu piel de los rayos UV con textura ligera.', visual: 'sun', badge: 'Bestseller' },
  { id: 'aceite', name: 'Aceite Desmaquillante', brand: 'Trendy', category: 'Cuidado Facial', price: 16000, description: 'Contiene 120 ml', detail: 'Disuelve maquillaje e impurezas sin resecar.', visual: 'pink', badge: 'fresh' },
  { id: 'tonico', name: 'Tónico de Rosas', brand: 'Trendy', category: 'Cuidado Facial', price: 22000, description: 'Contiene 360 ml', detail: 'Refresca, tonifica y prepara la piel para tu rutina.', visual: 'rose', badge: 'cool' },
  { id: 'fijador', name: 'Fijador Retro Face', brand: 'Trendy', category: 'Cuidado Facial', price: 20000, description: 'Contiene 100 ml', detail: 'Prolonga el maquillaje con un acabado fresco.', visual: 'aqua', badge: 'Nuevo' },
  { id: 'bifasico', name: 'Desmaquillante Bifásico', brand: 'Trendy', category: 'Cuidado Facial', price: 20000, description: 'Contiene 120 ml', detail: 'Limpieza suave incluso para maquillaje a prueba de agua.', visual: 'lavender', badge: 'fresh' },
  { id: 'velo-salicilico', name: 'Velo Ácido Salicílico', brand: 'Bioaqua', category: 'Velos & Mascarillas', price: 4500, description: '1 velo facial', detail: 'Mascarilla de tela para ayudar a purificar y equilibrar.', visual: 'green', badge: 'cool' },
  { id: 'velo-vitamina', name: 'Velo Vitamina C', brand: 'Bioaqua', category: 'Velos & Mascarillas', price: 4500, description: '1 velo facial', detail: 'Mascarilla iluminadora para una piel con efecto glow.', visual: 'orange', badge: 'fresh' },
  { id: 'velo-hialuronico', name: 'Velo Ácido Hialurónico', brand: 'Bioaqua', category: 'Velos & Mascarillas', price: 4500, description: '1 velo facial', detail: 'Hidratación profunda en solo 15 minutos.', visual: 'blue', badge: 'cool' },
  { id: 'velo-retinol', name: 'Velo Retinol', brand: 'Bioaqua', category: 'Velos & Mascarillas', price: 4500, description: '1 velo facial', detail: 'Ayuda a revitalizar la apariencia de la piel.', visual: 'purple', badge: 'fresh' },
  { id: 'velo-centella', name: 'Velo Centella', brand: 'Bioaqua', category: 'Velos & Mascarillas', price: 4500, description: '1 velo facial', detail: 'Sensación calmante para pieles delicadas.', visual: 'leaf', badge: 'cool' },
  { id: 'velo-pepino', name: 'Velo de Pepino', brand: 'Bioaqua', category: 'Velos & Mascarillas', price: 4500, description: '1 velo facial', detail: 'Refresca y revitaliza tu piel.', visual: 'green', badge: 'fresh' },
  { id: 'gemas-brillantes', name: 'Cartón Gemas Brillantes', brand: 'Ushas', category: 'Accesorios', price: 6500, description: 'x100 unidades', detail: 'Gemas autoadhesivas para crear looks únicos.', visual: 'gems', badge: 'Nuevo' },
  { id: 'gemas-corazon', name: 'Cartón Gemas Corazón', brand: 'Ushas', category: 'Accesorios', price: 8500, description: 'x100 unidades', detail: 'Dale un toque divertido y brillante a tu maquillaje.', visual: 'heart', badge: 'Bestseller' },
  { id: 'gemas-alice', name: 'Gemas Alice Story', brand: 'Ushas', category: 'Accesorios', price: 7000, description: 'x1 cartón', detail: 'Gemas decorativas inspiradas en un cuento de fantasía.', visual: 'stars', badge: 'cool' },
  { id: 'parches', name: 'Parches AC Mild', brand: 'Karité', category: 'Parches Antiacné', price: 8000, description: 'x36 unidades', detail: 'Parches hidrocoloides para cuidar imperfecciones.', visual: 'patch', badge: 'Bestseller' },
  { id: 'balaca', name: 'Balaca Puffy Skincare', brand: 'Makeup Aifos', category: 'Accesorios', price: 12000, description: '1 unidad', detail: 'Mantén tu cabello fuera del rostro durante tu rutina.', visual: 'bow', badge: 'fresh' },
  { id: 'mona', name: 'Moña de Satín', brand: 'Makeup Aifos', category: 'Accesorios', price: 5000, description: '1 unidad', detail: 'El accesorio suave que tu cabello necesita.', visual: 'bow', badge: 'cool' },
  { id: 'gua-sha', name: 'Gua Sha Facial', brand: 'Makeup Aifos', category: 'Accesorios', price: 3000, description: '1 unidad', detail: 'Masajea tu rostro y disfruta un momento de autocuidado.', visual: 'gua', badge: 'fresh' },
]

const initialStockByCategory = {
  'Kits & Combos': 5,
  'Cuidado Facial': 8,
  'Velos & Mascarillas': 20,
  'Parches Antiacné': 10,
  Accesorios: 12,
}

const normalizeProduct = (product) => {
  const category = product.category === 'Accesorios & Gemas' ? 'Accesorios' : product.category
  const parsedStock = Number(product.stock)
  return {
    ...product,
    category,
    stock: Number.isFinite(parsedStock) ? Math.max(0, Math.floor(parsedStock)) : (initialStockByCategory[category] || 5),
  }
}

const officialProducts = productosIniciales.map((product) => normalizeProduct({
  id: product.id,
  name: product.nombre,
  brand: product.marca,
  category: product.categoria,
  price: product.precio,
  unitPrice: product.precioUnidadTotal,
  description: product.descripcion,
  detail: product.descripcion,
  stock: product.stock,
  imageUrl: product.imagen === '/logo.png' ? undefined : product.imagen,
  items: product.items?.map((item) => ({
    name: item.nombre,
    comboPrice: item.precioCombo,
    unitPrice: item.precioUnidad,
    imageUrl: item.imagen,
  })),
  savings: product.ahorro,
  visual: 'purple',
  badge: product.categoria === 'Kits & Combos' ? 'Combo' : 'Disponible',
}))

const defaultProducts = officialProducts
void legacyCatalogSeed

const formatPrice = (value) => `$${value.toLocaleString('es-CO')}`
const toDatabaseProduct = (product) => ({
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
    imagen: item.imageUrl,
  })) ?? null,
  stock: Number(product.stock),
  imagen: product.imageUrl || null,
})

const fromDatabaseProduct = (row) => normalizeProduct({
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
    imageUrl: item.imagen ?? item.imageUrl,
  })) : undefined,
  stock: row.stock,
  imageUrl: row.imagen === '/logo.png' ? undefined : row.imagen || undefined,
  visual: 'purple',
  badge: row.categoria === 'Kits & Combos' ? 'Combo' : 'Disponible',
})

function ProductVisual({ type, imageUrl }) {
  if (imageUrl) {
    return <div className="product-visual custom-product-visual"><img src={imageUrl} alt="" /></div>
  }

  return (
    <div className={`product-visual visual-${type}`}>
      <Sparkles size={18} className="visual-sparkle sparkle-one" />
      <div className="visual-bottle">
        <div className="bottle-cap" />
        <div className="bottle-label">{type === 'gems' || type === 'heart' ? '✦' : 'aifos'}</div>
      </div>
      <div className="visual-decoration" />
    </div>
  )
}

function ProductCard({ product, onAdd, onDetails, isAdmin, onEdit, onDelete, onStockChange }) {
  const isKit = Boolean(product.unitPrice)
  const savings = isKit ? (product.savings ?? product.unitPrice - product.price) : 0
  const isSoldOut = product.stock === 0

  return (
    <article className={`product-card${isSoldOut ? ' sold-out-card' : ''}`}>
      <button className="product-image-button" onClick={() => onDetails(product)} aria-label={`Ver detalles de ${product.name}`}>
        <ProductVisual type={product.visual} imageUrl={product.imageUrl} />
        <span className={`product-badge${isSoldOut ? ' sold-out-badge' : isKit ? ' combo-badge' : ''}`}>{isSoldOut ? 'Agotado' : isKit ? `Combo · Ahorra ${formatPrice(savings)}` : product.badge}</span>
        <span className="quick-view">Ver detalle <ArrowRight size={13} /></span>
      </button>
      <div className="product-content">
        <p className="product-brand">{product.brand}</p>
        <h3>{product.name}</h3>
        {isKit
          ? <button className="product-description combo-description" onClick={() => onDetails(product)}>{product.items?.length || 3} productos incluidos · Ver qué incluye</button>
          : <p className="product-description">{product.description}</p>}
        <div className="product-price-row">
          <strong>{formatPrice(product.price)}</strong>
          {isKit && <del>{formatPrice(product.unitPrice)}</del>}
        </div>
        <span className={`stock-status${product.stock < 3 && !isSoldOut ? ' low-stock' : ''}`}>
          {isSoldOut ? 'Sin unidades disponibles' : product.stock < 3 ? `Últimas unidades · ${product.stock}` : 'Disponible'}
        </span>
        <button className="add-button" disabled={isSoldOut} onClick={() => onAdd(product)}>
          {isSoldOut ? 'Agotado' : <><Plus size={16} /> Agregar al pedido</>}
        </button>
        {isAdmin && <div className="admin-card-actions">
          <button onClick={() => onEdit(product)}><Pencil size={13} /> Editar</button>
          <button className="danger" onClick={() => onDelete(product)}><Trash2 size={13} /> Eliminar</button>
          <div className="stock-quick-control"><span>Stock</span><button disabled={product.stock === 0} onClick={() => onStockChange(product.id, -1)} aria-label={`Reducir stock de ${product.name}`}><Minus size={12} /></button><b>{product.stock}</b><button onClick={() => onStockChange(product.id, 1)} aria-label={`Aumentar stock de ${product.name}`}><Plus size={12} /></button></div>
        </div>}
      </div>
    </article>
  )
}

function ProductDetailsModal({ product, onClose, onAdd }) {
  const isCombo = product.items?.length > 0
  const isSoldOut = product.stock === 0
  const savings = product.savings ?? (product.unitPrice - product.price)

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`detail-modal${isCombo ? ' combo-detail-modal' : ''}`} role="dialog" aria-modal="true" aria-label={product.name}>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        {isCombo ? (
          <div className="combo-detail-content">
            <div className="combo-detail-summary">
              <ProductVisual type={product.visual} imageUrl={product.imageUrl} />
              <div>
                <p className="product-brand">{product.brand} · Combo</p>
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <strong className="combo-detail-price">{formatPrice(product.price)}</strong>
                <del className="combo-detail-unit-total">Por separado: {formatPrice(product.unitPrice)}</del>
              </div>
            </div>
            <div className="combo-detail-section-heading">
              <span className="eyebrow">3 esenciales para tu rutina</span>
              <h3>Lo que incluye tu combo</h3>
            </div>
            <div className="combo-gallery">
              {product.items.map((item, index) => (
                <article className="combo-gallery-item" key={item.name}>
                  <div className={`combo-item-art combo-art-${index + 1}`}>
                    {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <div className="combo-item-bottle"><span>aifos</span></div>}
                    <Sparkles size={16} />
                  </div>
                  <div className="combo-gallery-copy">
                    <h4>{item.name}</h4>
                    <div><span>En combo</span><strong>{formatPrice(item.comboPrice)}</strong></div>
                    <div><span>Por unidad</span><del>{formatPrice(item.unitPrice)}</del></div>
                  </div>
                </article>
              ))}
            </div>
            <div className="combo-detail-footer">
              <div className="combo-detail-savings">✨ ¡AHÓRRATE {formatPrice(savings)} llevando el combo!</div>
              <button className="add-button" disabled={isSoldOut} onClick={() => { onAdd(product); onClose() }}>
                {isSoldOut ? 'Agotado' : <>Agregar combo al pedido · {formatPrice(product.price)} <Plus size={16} /></>}
              </button>
            </div>
          </div>
        ) : (
          <>
            <ProductVisual type={product.visual} imageUrl={product.imageUrl} />
            <div className="detail-copy">
              <p className="product-brand">{product.brand}</p>
              <h2>{product.name}</h2>
              <p>{product.detail}</p>
              {product.unitPrice && <div className="detail-comparison"><span>Precio combo <strong>{formatPrice(product.price)}</strong></span><span>Precio unidad <del>{formatPrice(product.unitPrice)}</del></span><em><Check size={14} /> Ahorras {formatPrice(savings)}</em></div>}
              <div className="detail-action"><strong>{formatPrice(product.price)}</strong><button className="add-button" disabled={isSoldOut} onClick={() => { onAdd(product); onClose() }}>{isSoldOut ? 'Agotado' : <>Agregar al pedido <Plus size={17} /></>}</button></div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function ProductForm({ product, onSave, onClose }) {
  const [form, setForm] = useState(product || {
    name: '', brand: '', category: 'Cuidado Facial', price: '', unitPrice: '',
    description: '', detail: '',     visual: 'purple', badge: 'Nuevo', imageUrl: '', stock: 0,
  })

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const readImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => updateField('imageUrl', reader.result)
    reader.readAsDataURL(file)
  }

  const submit = (event) => {
    event.preventDefault()
    onSave({
      ...form,
      id: form.id || `producto-${Date.now()}`,
      name: form.name.trim(),
      brand: form.brand.trim(),
      price: Number(form.price),
      unitPrice: form.unitPrice ? Number(form.unitPrice) : undefined,
      stock: Math.max(0, Math.floor(Number(form.stock))),
      description: form.description.trim() || 'Producto disponible para entrega inmediata',
      detail: form.detail.trim() || form.description.trim() || 'Producto seleccionado por Makeup Aifos.',
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="admin-form-modal" onSubmit={submit}>
        <div className="admin-modal-heading">
          <div><span className="eyebrow">Panel local</span><h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2></div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        </div>
        <div className="admin-form-grid">
          <label>Nombre<input required value={form.name} onChange={(event) => updateField('name', event.target.value)} placeholder="Nombre del producto" /></label>
          <label>Marca<input required value={form.brand} onChange={(event) => updateField('brand', event.target.value)} placeholder="Bioaqua, Trendy..." /></label>
          <label>Categoría<select value={form.category} onChange={(event) => updateField('category', event.target.value)}>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Precio individual<input required min="0" type="number" value={form.price} onChange={(event) => updateField('price', event.target.value)} placeholder="25000" /></label>
          <label>Precio combo <span>(opcional)</span><input min="0" type="number" value={form.unitPrice || ''} onChange={(event) => updateField('unitPrice', event.target.value)} placeholder="Precio normal" /></label>
          <label>Ahorro <span>(opcional)</span><input min="0" type="number" value={form.unitPrice && form.price ? Number(form.unitPrice) - Number(form.price) : ''} readOnly placeholder="Automático" /></label>
          <label>Cantidad disponible (Stock)<input required min="0" type="number" value={form.stock} onChange={(event) => updateField('stock', event.target.value)} placeholder="5" /></label>
        </div>
        <label>Descripción<input required value={form.description} onChange={(event) => updateField('description', event.target.value)} placeholder="Descripción breve visible en la tarjeta" /></label>
        <label>Detalle ampliado <span>(opcional)</span><textarea value={form.detail || ''} onChange={(event) => updateField('detail', event.target.value)} placeholder="Información adicional del producto" rows="2" /></label>
        <div className="image-upload-grid">
          <label>Subir foto<input type="file" accept="image/*" onChange={readImage} /></label>
          <label>URL de imagen<input value={form.imageUrl?.startsWith('data:') ? '' : form.imageUrl || ''} onChange={(event) => updateField('imageUrl', event.target.value)} placeholder="https://..." /></label>
        </div>
        {form.imageUrl && <div className="admin-image-preview"><img src={form.imageUrl} alt="Vista previa del producto" /><button type="button" onClick={() => updateField('imageUrl', '')}>Quitar imagen</button></div>}
        <div className="admin-form-footer"><button type="button" className="cancel-button" onClick={onClose}>Cancelar</button><button className="save-button" type="submit"><Check size={16} /> Guardar producto</button></div>
      </form>
    </div>
  )
}

function AdminLogin({ onSuccess, onClose }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const submit = (event) => {
    event.preventDefault()
    if (password === 'admin123') onSuccess()
    else setError('Clave incorrecta. Intenta de nuevo.')
  }
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="admin-login-modal" onSubmit={submit}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
        <div className="login-icon"><LockKeyhole size={22} /></div>
        <span className="eyebrow">Acceso privado</span><h2>Panel de administración</h2>
        <p>Gestiona tu catálogo localmente desde este dispositivo.</p>
        <label>Clave de administrador<input autoFocus type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} placeholder="Ingresa la clave" /></label>
        {error && <small className="form-error">{error}</small>}
        <button className="save-button" type="submit">Entrar al panel <ArrowRight size={16} /></button>
      </form>
    </div>
  )
}

function CartItem({ item, onChange, maxStock }) {
  return (
    <div className="cart-item">
      <ProductVisual type={item.visual} imageUrl={item.imageUrl} />
      <div className="cart-item-info">
        <p>{item.brand}</p>
        <strong>{item.name}</strong>
        <span>{formatPrice(item.price)}</span>
      </div>
      <div className="quantity-control">
        <button onClick={() => onChange(item.id, -1)} aria-label={`Reducir cantidad de ${item.name}`}><Minus size={13} /></button>
        <b>{item.quantity}</b>
        <button disabled={item.quantity >= maxStock} onClick={() => onChange(item.id, 1)} aria-label={`Aumentar cantidad de ${item.name}`}><Plus size={13} /></button>
      </div>
    </div>
  )
}

function App() {
  const [catalog, setCatalog] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [databaseError, setDatabaseError] = useState('')
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [customer, setCustomer] = useState({ name: '', address: '', payment: 'Nequi' })
  const [heroImage, setHeroImage] = useState('')
  const [heroImageUrl, setHeroImageUrl] = useState('')

  useEffect(() => {
    let active = true
    const loadSupabaseData = async () => {
      if (!isSupabaseConfigured || !supabase) {
        setDatabaseError('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para conectar el catálogo.')
        setCatalogLoading(false)
        return
      }

      try {
        const { data: productRows, error: productError } = await supabase.from('productos').select('*')
        if (productError) throw productError

        let rows = productRows || []
        if (rows.length === 0) {
          const { error: seedError } = await supabase
            .from('productos')
            .upsert(defaultProducts.map(toDatabaseProduct), { onConflict: 'id' })
          if (seedError) throw seedError

          const { data: seededRows, error: seededReadError } = await supabase.from('productos').select('*')
          if (seededReadError) throw seededReadError
          rows = seededRows || []
        }
        if (rows.length === 0) throw new Error('Supabase no devolvió productos después de inicializar el catálogo.')

        if (active) setCatalog(rows.map(fromDatabaseProduct))

        const { data: heroConfig, error: heroConfigError } = await supabase
          .from('configuracion')
          .select('valor')
          .eq('clave', 'hero_imagen')
          .maybeSingle()
        if (heroConfigError) throw heroConfigError
        if (active) {
          setHeroImage(heroConfig?.valor || '')
          setDatabaseError('')
        }
      } catch (error) {
        if (active) setDatabaseError(`No se pudo cargar la información de Supabase: ${error.message}`)
      } finally {
        if (active) setCatalogLoading(false)
      }
    }

    loadSupabaseData()
    return () => { active = false }
  }, [])

  const filteredProducts = useMemo(() => catalog.filter((product) => {
    const matchesCategory = activeCategory === 'Todos' || product.category === activeCategory
    const query = search.toLowerCase().trim()
    const matchesSearch = !query || `${product.name} ${product.brand}`.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  }), [activeCategory, search, catalog])

  const itemCount = cart.reduce((total, item) => total + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const soldOutCount = catalog.filter((product) => product.stock === 0).length
  const totalStock = catalog.reduce((sum, product) => sum + product.stock, 0)
  const hasUnavailableCartItems = cart.some((item) => {
    const currentProduct = catalog.find((product) => product.id === item.id)
    return !currentProduct || item.quantity > currentProduct.stock
  })

  const addToCart = (product) => {
    const currentProduct = catalog.find((item) => item.id === product.id)
    if (!currentProduct || currentProduct.stock < 1) return
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        if (existing.quantity >= currentProduct.stock) return current
        return current.map((item) => item.id === product.id ? { ...item, ...currentProduct, quantity: item.quantity + 1 } : item)
      }
      return [...current, { ...currentProduct, quantity: 1 }]
    })
  }

  const changeQuantity = (id, amount) => {
    const currentProduct = catalog.find((product) => product.id === id)
    setCart((current) => current.flatMap((item) => {
      if (item.id !== id) return [item]
      const quantity = item.quantity + amount
      const maxStock = currentProduct?.stock ?? 0
      return quantity > 0 && quantity <= maxStock ? [{ ...item, ...currentProduct, quantity }] : quantity > maxStock ? [item] : []
    }))
  }

  const changeStock = async (id, amount) => {
    if (!supabase) {
      setDatabaseError('No se puede actualizar el inventario: falta configurar Supabase en .env.')
      return
    }

    const product = catalog.find((item) => item.id === id)
    if (!product) return
    const stock = Math.max(0, product.stock + amount)
    const { error } = await supabase.from('productos').update({ stock }).eq('id', id)
    if (error) {
      setDatabaseError(`No se pudo actualizar el stock de ${product.name}: ${error.message}`)
      return
    }

    setCatalog((current) => current.map((item) => item.id === id ? { ...item, stock } : item))
    setDatabaseError('')
  }

  const saveHeroImage = async (image) => {
    if (!supabase) {
      setDatabaseError('No se puede guardar la imagen principal: falta configurar Supabase en .env.')
      return
    }
    const { error } = await supabase.from('configuracion')
      .upsert({ clave: 'hero_imagen', valor: image }, { onConflict: 'clave' })
    if (error) {
      setDatabaseError(`No se pudo guardar la imagen principal: ${error.message}`)
      return
    }
    setHeroImage(image)
    setHeroImageUrl('')
    setDatabaseError('')
  }

  const readHeroImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') saveHeroImage(reader.result)
    }
    reader.onerror = () => window.alert('No se pudo leer la imagen seleccionada.')
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const restoreHeroImage = async () => {
    if (!supabase) {
      setDatabaseError('No se puede restaurar la imagen principal: falta configurar Supabase en .env.')
      return
    }
    await saveHeroImage('')
  }

  const resetCatalog = async () => {
    if (!window.confirm('¿Restablecer todo el catálogo oficial y descartar cambios locales?')) return
    if (!supabase) {
      setDatabaseError('No se puede restablecer el catálogo: falta configurar Supabase en .env.')
      return
    }
    const { error: upsertError } = await supabase.from('productos')
      .upsert(defaultProducts.map(toDatabaseProduct), { onConflict: 'id' })
    if (upsertError) {
      setDatabaseError(`No se pudo restablecer el catálogo: ${upsertError.message}`)
      return
    }

    const officialIds = defaultProducts.map((product) => product.id)
    const { data: currentRows, error: readError } = await supabase.from('productos').select('id')
    if (readError) {
      setDatabaseError(`El catálogo se sincronizó, pero no se pudo verificar: ${readError.message}`)
      return
    }
    const extraIds = (currentRows || []).map((row) => row.id).filter((id) => !officialIds.includes(id))
    if (extraIds.length) {
      const { error: deleteError } = await supabase.from('productos').delete().in('id', extraIds)
      if (deleteError) {
        setDatabaseError(`El catálogo oficial se cargó, pero no se pudieron quitar productos adicionales: ${deleteError.message}`)
        return
      }
    }
    setCatalog(defaultProducts)
    setCart([])
    setSelectedProduct(null)
    setDatabaseError('')
  }

  const saveProduct = async (product) => {
    if (!supabase) {
      setDatabaseError('No se puede guardar el producto: falta configurar Supabase en .env.')
      return
    }
    const { error } = await supabase.from('productos')
      .upsert(toDatabaseProduct(product), { onConflict: 'id' })
    if (error) {
      setDatabaseError(`No se pudo guardar ${product.name}: ${error.message}`)
      return
    }
    setCatalog((current) => current.some((item) => item.id === product.id)
      ? current.map((item) => item.id === product.id ? product : item)
      : [...current, product])
    setEditingProduct(null)
    setDatabaseError('')
  }

  const deleteProduct = async (product) => {
    if (!window.confirm(`¿Eliminar "${product.name}" del catálogo?`)) return
    if (!supabase) {
      setDatabaseError('No se puede eliminar el producto: falta configurar Supabase en .env.')
      return
    }
    const { error } = await supabase.from('productos').delete().eq('id', product.id)
    if (error) {
      setDatabaseError(`No se pudo eliminar ${product.name}: ${error.message}`)
      return
    }
    setCatalog((current) => current.filter((item) => item.id !== product.id))
    setCart((current) => current.filter((item) => item.id !== product.id))
    if (selectedProduct?.id === product.id) setSelectedProduct(null)
    setDatabaseError('')
  }

  const openWhatsApp = async () => {
    if (!cart.length || hasUnavailableCartItems) return
    if (!supabase) {
      setDatabaseError('No se puede confirmar el pedido: falta configurar Supabase en .env.')
      return
    }
    const whatsappWindow = window.open('about:blank', '_blank')
    if (!whatsappWindow) {
      setDatabaseError('Permite las ventanas emergentes para abrir WhatsApp y confirmar tu pedido.')
      return
    }

    const updatedProducts = []
    try {
      for (const item of cart) {
        const product = catalog.find((entry) => entry.id === item.id)
        if (!product || item.quantity > product.stock) {
          throw new Error(`El stock de ${item.name} cambió. Actualiza las cantidades antes de confirmar.`)
        }
        const stock = product.stock - item.quantity
        const { data, error } = await supabase.from('productos')
          .update({ stock })
          .eq('id', product.id)
          .eq('stock', product.stock)
          .select('id, stock')
          .maybeSingle()
        if (error) throw error
        if (!data) throw new Error(`El stock de ${item.name} cambió en otra sesión. Revisa tu pedido.`)
        updatedProducts.push({ product, stock })
        setCatalog((current) => current.map((entry) => entry.id === product.id ? { ...entry, stock } : entry))
      }

      const itemLines = cart.map((item) => `• ${item.quantity}x ${item.name} (${formatPrice(item.price * item.quantity)})`).join('\n')
      const message = `Hola Makeup Aifos ✨\n\nQuiero hacer este pedido:\n${itemLines}\n\nTotal: ${formatPrice(total)}\nNombre: ${customer.name || 'Por confirmar'}\nEntrega: ${customer.address || 'Por confirmar'}\nMétodo de pago: ${customer.payment}`
      whatsappWindow.location.href = `https://wa.me/573135960228?text=${encodeURIComponent(message)}`
      setDatabaseError('')
    } catch (error) {
      whatsappWindow.close()
      const rollbackErrors = []
      for (const { product, stock } of updatedProducts.reverse()) {
        const { data, error: rollbackError } = await supabase.from('productos')
          .update({ stock: product.stock })
          .eq('id', product.id)
          .eq('stock', stock)
          .select('id')
          .maybeSingle()
        if (rollbackError || !data) {
          rollbackErrors.push(`${product.name}${rollbackError ? `: ${rollbackError.message}` : ': el stock cambió en otra sesión'}`)
        } else {
          setCatalog((current) => current.map((entry) => entry.id === product.id
            ? { ...entry, stock: product.stock }
            : entry))
        }
      }
      const rollbackMessage = rollbackErrors.length
        ? ` No se pudo revertir el stock de ${rollbackErrors.join(', ')}; verifica el inventario en Supabase.`
        : ''
      setDatabaseError(`No se pudo confirmar el pedido: ${error.message}.${rollbackMessage}`)
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" aria-label="Makeup Aifos inicio">
            <img className="brand-logo" src="/logo.png?v=2" alt="Logo Makeup aifos" />
            <span><strong>Makeup <i>aifos</i></strong><small>Cuidado Facial <b>&</b> Skincare</small></span>
          </a>
          <nav className="desktop-nav" aria-label="Navegación principal">
            <a href="#catalogo">Catálogo</a>
            <a href="#favoritos">Favoritos</a>
            <a href="https://instagram.com/makeup_aifos" target="_blank" rel="noreferrer"><Camera size={16} /> @makeup_aifos</a>
          </nav>
          <button className="header-admin-access" onClick={() => setShowLogin(true)} aria-label="Abrir administración" title="Admin"><LockKeyhole size={16} /></button>
          <button className="header-cart" onClick={() => setIsCartOpen(true)} aria-label={`Abrir pedido, ${itemCount} artículos`}>
            <ShoppingBag size={20} /><span>{itemCount}</span>
          </button>
        </div>
      </header>
      {isAdmin && <div className="admin-mode-bar"><span>✨ Modo Administrador Activo</span><div className="admin-metrics"><span>Total Productos: <b>{catalog.length}</b></span><span>Agotados: <b>{soldOutCount}</b></span><span>Stock Total: <b>{totalStock}</b></span></div><button className="reset-catalog-button" onClick={resetCatalog}>Restablecer Catálogo Oficial</button><button onClick={() => setIsAdmin(false)}>Salir / Modo Cliente</button></div>}
      {databaseError && <div className="database-notice" role="alert">{databaseError}</div>}

      <main>
        <section className="hero-band">
          <div className="hero-section">
            <div className="hero-copy">
              <div className="welcome-info">
                <a href="https://instagram.com/makeup_aifos" target="_blank" rel="noreferrer"><Camera size={14} /> @makeup_aifos</a>
                <span><CreditCard size={14} /> Nequi</span>
                <span><Banknote size={14} /> Efectivo</span>
              </div>
              <span className="eyebrow"><Sparkles size={14} /> Tu ritual, tu momento</span>
              <h1>Tu piel merece<br /><em>sentirse increíble.</em></h1>
              <p>Descubre productos seleccionados para consentir tu piel todos los días.</p>
              <a className="hero-cta" href="#catalogo">Explorar catálogo <ArrowRight size={17} /></a>
            </div>
            <div className="hero-art hero-art-panel" aria-hidden={!isAdmin && !heroImage}>
              {heroImage ? <img className="hero-custom-image" src={heroImage} alt="Imagen principal Makeup Aifos" /> : <>
                <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
                <span className="hero-sticker">skin<br />first</span>
                <div className="hero-product hero-product-main"><div className="hero-cap" /><span>bioaqua<br /><small>rice</small></span></div>
                <div className="hero-product hero-product-small"><div className="hero-cap" /><span>aifos<br /><small>glow</small></span></div>
                <div className="hero-leaf">✦</div>
              </>}
              {isAdmin && <div className="hero-image-admin">
                <label className="hero-image-upload"><Camera size={14} /> Cambiar imagen principal<input type="file" accept="image/*" onChange={readHeroImage} /></label>
                <div className="hero-image-url">
                  <input aria-label="URL de imagen principal" type="url" value={heroImageUrl} onChange={(event) => setHeroImageUrl(event.target.value)} placeholder="Pegar URL de imagen" />
                  <button disabled={!heroImageUrl.trim()} onClick={() => saveHeroImage(heroImageUrl.trim())}>Usar URL</button>
                </div>
                {heroImage && <button className="hero-image-restore" onClick={restoreHeroImage}><RotateCcw size={12} /> Restaurar ilustración</button>}
              </div>}
            </div>
          </div>

          <div className="trust-band">
            <div className="trust-row">
              <div><Truck size={20} /><span><b>Envíos nacionales</b><small>Recibe en la puerta de tu casa</small></span></div>
              <div><Sparkles size={20} /><span><b>Productos seleccionados</b><small>Calidad para tu piel</small></span></div>
              <div><Star size={20} /><span><b>Atención personalizada</b><small>Estamos para ayudarte</small></span></div>
            </div>
          </div>
        </section>

        <section className="catalog-section" id="catalogo">
          {catalogLoading && <p className="database-loading" role="status">Conectando con el catálogo...</p>}
          <div className="section-heading">
            <div><span className="eyebrow">Colección Aifos</span><h2>Encuentra tu <em>favorito.</em></h2></div>
            {isAdmin && <button className="new-product-button" onClick={() => setEditingProduct({})}><Plus size={17} /> Nuevo Producto</button>}
            <div className="search-box"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar producto o marca..." aria-label="Buscar producto o marca" />{search && <button onClick={() => setSearch('')} aria-label="Limpiar búsqueda"><X size={15} /></button>}</div>
          </div>
          <div className="category-tabs" role="tablist">
            {categories.map((category) => <button key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} role="tab" aria-selected={activeCategory === category}>{category}</button>)}
          </div>
          <div className="results-meta"><span>{filteredProducts.length} productos</span><button>Más vendidos <ChevronDown size={15} /></button></div>
          {filteredProducts.length ? <div className="product-grid">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} onDetails={setSelectedProduct} isAdmin={isAdmin} onEdit={setEditingProduct} onDelete={deleteProduct} onStockChange={changeStock} />)}</div> : !catalogLoading && !databaseError && <div className="empty-results"><Search size={32} /><h3>No encontramos ese producto</h3><p>Prueba con otra búsqueda o categoría.</p></div>}
        </section>
      </main>

      <footer className="site-footer">
        <div><a className="brand" href="#"><img className="brand-logo" src="/logo.png?v=2" alt="Logo Makeup aifos" /><span><strong>Makeup <i>aifos</i></strong><small>Cuidado Facial & Skincare</small></span></a><p>Pequeños rituales, grandes cambios.</p><button className="admin-access-button" onClick={() => setShowLogin(true)}><LockKeyhole size={13} /> Admin</button></div>
        <div className="footer-links"><a href="https://instagram.com/makeup_aifos" target="_blank" rel="noreferrer"><Camera size={17} /> @makeup_aifos</a><a href="https://wa.me/573135960228" target="_blank" rel="noreferrer">Pedidos por WhatsApp <ArrowRight size={16} /></a></div>
      </footer>

      {itemCount > 0 && <button className="floating-cart" onClick={() => setIsCartOpen(true)}><ShoppingBag size={20} /><span>Mi pedido · {itemCount} {itemCount === 1 ? 'artículo' : 'artículos'}</span><b>{formatPrice(total)}</b></button>}

      {selectedProduct && <ProductDetailsModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={(product) => { addToCart(product); setIsCartOpen(true) }} />}
      {showLogin && <AdminLogin onSuccess={() => { setIsAdmin(true); setShowLogin(false) }} onClose={() => setShowLogin(false)} />}
      {editingProduct && <ProductForm product={editingProduct.id ? editingProduct : null} onSave={saveProduct} onClose={() => setEditingProduct(null)} />}

      {isCartOpen && <div className="modal-backdrop cart-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setIsCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Tu pedido"><div className="drawer-heading"><div className="drawer-brand"><img className="brand-logo drawer-order-logo w-11 h-11 rounded-full object-contain shrink-0 border border-purple-200" style={{ width: '44px', height: '44px', minWidth: '44px' }} src="/logo.png?v=2" alt="Logo Makeup aifos" /><div className="drawer-title"><span className="drawer-eyebrow">MAKEUP AIFOS</span><h2>Tu pedido <span>({itemCount})</span></h2></div></div><button className="modal-close drawer-close shrink-0" onClick={() => setIsCartOpen(false)} aria-label="Cerrar"><X size={20} /></button></div>{cart.length ? <><div className="cart-items">{cart.map((item) => <CartItem key={item.id} item={item} maxStock={catalog.find((product) => product.id === item.id)?.stock || 0} onChange={changeQuantity} />)}</div>{hasUnavailableCartItems && <p className="stock-warning">Algunas cantidades superan el stock actual. Ajusta tu pedido antes de continuar.</p>}<div className="checkout-form"><h3>Datos de entrega</h3><label>Nombre<input value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="¿Cómo te llamas?" /></label><label>Dirección / Municipio<input value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="Ej. Bogotá, Chapinero" /></label><label>Método de pago<select value={customer.payment} onChange={(event) => setCustomer({ ...customer, payment: event.target.value })}><option>Nequi · 313 596 0228</option><option>Efectivo contraentrega</option></select></label></div><div className="cart-total"><span>Total a pagar</span><strong>{formatPrice(total)}</strong></div><button className="whatsapp-button" disabled={hasUnavailableCartItems} onClick={openWhatsApp}>Hacer Pedido por WhatsApp <ArrowRight size={18} /></button><p className="whatsapp-note">Te llevaremos a WhatsApp para confirmar tu pedido.</p></> : <div className="empty-cart"><PackageOpen size={42} /><h3>Tu pedido está vacío</h3><p>Agrega tus favoritos y empieza tu ritual.</p><button className="add-button" onClick={() => setIsCartOpen(false)}>Ver catálogo <ArrowRight size={16} /></button></div>}</aside></div>}
    </div>
  )
}

export default App
