import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BarChart3,
  Camera,
  ClipboardList,
  LogOut,
  Moon,
  Package,
  RotateCcw,
  Search,
  TrendingUp,
  Trash2,
  Sun,
  X,
} from 'lucide-react'
import '../App.css'
import { categories, defaultProducts, fromDatabaseProduct, toDatabaseProduct } from '../lib/catalog.js'
import { isSupabaseConfigured, subirImagenStorage, supabase } from '../lib/supabase.js'

const emptyProduct = {
  id: '',
  name: '',
  brand: '',
  category: 'Cuidado Facial',
  price: '',
  unitPrice: '',
  savings: '',
  description: '',
  stock: 0,
  imageUrl: '',
  items: [],
}

const formatPrice = (value) => `$${Number(value || 0).toLocaleString('es-CO')}`
const displayStatus = (status) => ({
  pendiente: 'Pendiente',
  pagado_entregado: 'Pagado / Entregado',
  cancelado: 'Cancelado',
}[status] || status)

function ProductEditor({ product, onClose, onSave, saving }) {
  const [form, setForm] = useState(product || emptyProduct)
  const [selectedImage, setSelectedImage] = useState(null)
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  useEffect(() => () => {
    if (selectedImage?.previewUrl) URL.revokeObjectURL(selectedImage.previewUrl)
  }, [selectedImage])

  const selectImage = (event) => {
    const file = event.target.files?.[0]
    if (file) setSelectedImage({ file, previewUrl: URL.createObjectURL(file) })
    event.target.value = ''
  }

  const submit = (event) => {
    event.preventDefault()
    onSave({
      ...form,
      id: form.id || `producto-${crypto.randomUUID()}`,
      name: form.name.trim(),
      brand: form.brand.trim(),
      price: Number(form.price),
      unitPrice: form.unitPrice === '' ? undefined : Number(form.unitPrice),
      savings: form.unitPrice === '' ? undefined : Number(form.unitPrice) - Number(form.price),
      stock: product ? product.stock : Math.max(0, Math.floor(Number(form.stock))),
      description: form.description.trim(),
      detail: form.description.trim(),
    }, selectedImage?.file)
  }

  return (
    <div className="admin-panel-overlay">
      <form className="admin-panel-editor" onSubmit={submit}>
        <div className="admin-panel-title">
          <div><span className="eyebrow">Catálogo</span><h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2></div>
          <button type="button" className="admin-panel-secondary" onClick={onClose}>Cancelar</button>
        </div>
        <div className="admin-panel-form-grid">
          <label>Nombre<input required value={form.name} onChange={(event) => update('name', event.target.value)} /></label>
          <label>Marca<input required value={form.brand} onChange={(event) => update('brand', event.target.value)} /></label>
          <label>Categoría<select value={form.category} onChange={(event) => update('category', event.target.value)}>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Precio<input required min="0" step="1" type="number" value={form.price} onChange={(event) => update('price', event.target.value)} /></label>
          <label>Precio suelto / unidad<input min="0" step="1" type="number" value={form.unitPrice ?? ''} onChange={(event) => update('unitPrice', event.target.value)} /></label>
          {product
            ? <p className="admin-panel-stock-note">Stock actual: <strong>{product.stock}</strong>. Registra cambios desde Inventario para mantener el Kardex.</p>
            : <label>Stock inicial<input required min="0" step="1" type="number" value={form.stock} onChange={(event) => update('stock', event.target.value)} /></label>}
        </div>
        <label>Descripción<input required value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
        <label className="admin-panel-secondary admin-panel-file-control"><Camera size={15} /> Seleccionar foto desde galería / archivo<input type="file" accept="image/*" onChange={selectImage} /></label>
        {selectedImage && <p className="admin-panel-selected-file">{selectedImage.file.name}</p>}
        {(selectedImage?.previewUrl || form.imageUrl) && <img className="admin-panel-preview" src={selectedImage?.previewUrl || form.imageUrl} alt="Vista previa del producto" />}
        <button className="admin-panel-primary" type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar producto'}</button>
      </form>
    </div>
  )
}

function InventoryAdjustmentModal({ product, type, onClose, onSubmit, saving }) {
  const [quantity, setQuantity] = useState('1')
  const [reason, setReason] = useState('')
  const isEntry = type === 'entrada'

  const submit = (event) => {
    event.preventDefault()
    onSubmit({ quantity: Number(quantity), reason: reason.trim() })
  }

  return (
    <div className="admin-panel-overlay">
      <form className="admin-panel-editor admin-panel-compact-editor" onSubmit={submit}>
        <div className="admin-panel-title">
          <div><span className="eyebrow">Inventario · {product.stock} disponibles</span><h2>{isEntry ? 'Registrar entrada' : 'Registrar salida / ajuste'}</h2></div>
          <button type="button" className="admin-panel-icon-button" onClick={onClose} aria-label="Cerrar"><X size={19} /></button>
        </div>
        <p className="admin-panel-modal-product">{product.name}</p>
        <label>Cantidad<input required min="1" max={isEntry ? undefined : product.stock} step="1" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
        <label>Motivo<input required maxLength="240" value={reason} onChange={(event) => setReason(event.target.value)} placeholder={isEntry ? 'Llegó pedido proveedor' : 'Daño, regalo, uso, ajuste…'} /></label>
        <button className="admin-panel-primary" type="submit" disabled={saving || Number(quantity) < 1}>{saving ? 'Guardando…' : 'Guardar movimiento'}</button>
      </form>
    </div>
  )
}

function ManualSaleModal({ products, onClose, onSubmit, saving }) {
  const [customer, setCustomer] = useState({ name: '', phone: '', city: '', address: '', payment: 'Efectivo' })
  const [quantities, setQuantities] = useState({})
  const selectedItems = products
    .map((product) => ({ product, quantity: Math.floor(Number(quantities[product.id] || 0)) }))
    .filter((entry) => entry.quantity > 0)
  const total = selectedItems.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0)

  const updateQuantity = (id, value) => {
    const quantity = value === '' ? '' : Math.max(0, Math.floor(Number(value)))
    setQuantities((current) => ({ ...current, [id]: quantity }))
  }

  const submit = (event) => {
    event.preventDefault()
    onSubmit({ customer, items: selectedItems, total })
  }

  return (
    <div className="admin-panel-overlay">
      <form className="admin-panel-editor admin-panel-manual-editor" onSubmit={submit}>
        <div className="admin-panel-title">
          <div><span className="eyebrow">Instagram o venta en persona</span><h2>Registrar venta manual</h2></div>
          <button type="button" className="admin-panel-icon-button" onClick={onClose} aria-label="Cerrar"><X size={19} /></button>
        </div>
        <div className="admin-panel-form-grid">
          <label>Nombre del cliente<input required value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} /></label>
          <label>Teléfono (opcional)<input type="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} /></label>
          <label>Ciudad / Municipio (opcional)<input value={customer.city} onChange={(event) => setCustomer({ ...customer, city: event.target.value })} /></label>
          <label>Dirección o referencia (opcional)<input value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} /></label>
          <label>Método de pago<select value={customer.payment} onChange={(event) => setCustomer({ ...customer, payment: event.target.value })}><option>Efectivo</option><option>Nequi</option><option>Transferencia</option><option>Otro</option></select></label>
        </div>
        <div className="admin-panel-sale-products">
          <h3>Productos y cantidades</h3>
          {products.map((product) => (
            <label className="admin-panel-sale-product" key={product.id}>
              <span><strong>{product.name}</strong><small>{formatPrice(product.price)} · Stock {product.stock}</small></span>
              <input aria-label={`Cantidad de ${product.name}`} disabled={product.stock < 1} max={product.stock} min="0" type="number" value={quantities[product.id] ?? ''} onChange={(event) => updateQuantity(product.id, event.target.value)} />
            </label>
          ))}
        </div>
        <div className="admin-panel-sale-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
        <button className="admin-panel-primary" type="submit" disabled={saving || !selectedItems.length}>{saving ? 'Registrando…' : 'Registrar venta y descontar stock'}</button>
      </form>
    </div>
  )
}

function AdminPanel({ darkMode, onToggleDarkMode }) {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [movements, setMovements] = useState([])
  const [heroImage, setHeroImage] = useState('')
  const [heroUploading, setHeroUploading] = useState(false)
  const [productSearch, setProductSearch] = useState('')
  const [movementFilter, setMovementFilter] = useState('todos')
  const [activeTab, setActiveTab] = useState('resumen')
  const [editingProduct, setEditingProduct] = useState(false)
  const [adjustingProduct, setAdjustingProduct] = useState(null)
  const [adjustmentType, setAdjustmentType] = useState('entrada')
  const [manualSaleOpen, setManualSaleOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(isSupabaseConfigured
    ? ''
    : 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para acceder al panel.')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession)
        setCheckingSession(false)
        setError('')
      }
    })
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) setError(`No se pudo verificar la sesión: ${sessionError.message}`)
      setSession(data?.session || null)
      setCheckingSession(false)
    }).catch((sessionError) => {
      if (active) {
        setError(`No se pudo verificar la sesión: ${sessionError.message}`)
        setCheckingSession(false)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const loadData = useCallback(async () => {
    if (!supabase) return
    const { data: adminAllowed, error: authorizationError } = await supabase.rpc('is_aifos_admin')
    if (authorizationError) throw authorizationError
    if (!adminAllowed) throw new Error('Esta cuenta no está autorizada. Agrega su correo a public.admin_users.')
    const [
      { data: productRows, error: productError },
      { data: config, error: configError },
      { data: orderRows, error: orderError },
      { data: movementRows, error: movementError },
    ] = await Promise.all([
      supabase.from('productos').select('*').order('nombre'),
      supabase.from('configuracion').select('valor').eq('clave', 'hero_imagen').maybeSingle(),
      supabase.from('pedidos').select('*').order('creado_en', { ascending: false }),
      supabase.from('movimientos_inventario').select('*').order('creado_en', { ascending: false }),
    ])
    if (productError) throw productError
    if (configError) throw configError
    if (orderError) throw orderError
    if (movementError) throw movementError
    setProducts((productRows || []).map(fromDatabaseProduct))
    const heroUrl = config?.valor || ''
    setHeroImage(/^(data|blob):/i.test(heroUrl) ? '' : heroUrl)
    setOrders(orderRows || [])
    setMovements(movementRows || [])
  }, [])

  useEffect(() => {
    if (!session) return
    void Promise.resolve().then(async () => {
      setBusy(true)
      setError('')
      try {
        await loadData()
      } catch (loadError) {
        setError(`No se pudo cargar el panel: ${loadError.message}`)
      } finally {
        setBusy(false)
      }
    })
  }, [loadData, session])

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase()
    if (!query) return products
    return products.filter((product) => `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(query))
  }, [products, productSearch])

  const statistics = useMemo(() => {
    const now = new Date()
    const day = now.toDateString()
    const sameMonth = (timestamp) => {
      const date = new Date(timestamp)
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
    }
    const validOrders = orders.filter((order) => order.estado !== 'cancelado')
    return {
      soldToday: validOrders.filter((order) => new Date(order.creado_en).toDateString() === day)
        .reduce((sum, order) => sum + Number(order.total || 0), 0),
      soldMonth: validOrders.filter((order) => sameMonth(order.creado_en))
        .reduce((sum, order) => sum + Number(order.total || 0), 0),
      pending: orders.filter((order) => order.estado === 'pendiente').length,
      inventory: products.reduce((sum, product) => sum + Number(product.stock || 0), 0),
      lowStock: products.filter((product) => product.stock <= 3),
    }
  }, [orders, products])

  const topSellingProducts = useMemo(() => {
    const salesByProduct = new Map()
    const nonCancelledOrders = orders.filter((order) => order.estado !== 'cancelado')

    for (const order of nonCancelledOrders) {
      const items = Array.isArray(order.items) ? order.items : []
      for (const item of items) {
        const productId = item.id ?? item.producto_id
        const catalogProduct = products.find((product) => String(product.id) === String(productId))
        const name = item.nombre || item.name || catalogProduct?.name || 'Producto'
        const quantity = Number(item.cantidad || item.qty || 1)
        if (!Number.isFinite(quantity) || quantity <= 0) continue

        const savedPrice = Number(item.precio ?? item.price ?? item.precio_unitario ?? 0)
        const unitPrice = savedPrice || Number(catalogProduct?.price || 0)
        const savedSubtotal = item.subtotal == null ? 0 : Number(item.subtotal)
        const revenue = Number.isFinite(savedSubtotal) && savedSubtotal > 0
          ? savedSubtotal
          : quantity * unitPrice
        const key = productId == null ? name.toLocaleLowerCase('es') : String(productId)
        const current = salesByProduct.get(key) || { name, quantity: 0, revenue: 0 }

        salesByProduct.set(key, {
          key,
          name: current.name === 'Producto' ? name : current.name,
          quantity: current.quantity + quantity,
          revenue: current.revenue + revenue,
        })
      }
    }

    return [...salesByProduct.values()].sort((left, right) => (
      right.quantity - left.quantity
      || right.revenue - left.revenue
      || left.name.localeCompare(right.name, 'es')
    ))
  }, [orders, products])

  const filteredMovements = useMemo(() => movements.filter((movement) => {
    if (movementFilter === 'entradas') return ['entrada', 'devolucion', 'creacion'].includes(movement.tipo)
    if (movementFilter === 'ventas') return movement.tipo === 'venta'
    if (movementFilter === 'salidas') return movement.tipo === 'salida'
    return true
  }), [movements, movementFilter])

  const signIn = async (event) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
    } catch (authError) {
      setError(`No se pudo iniciar sesión: ${authError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) throw signOutError
    } catch (signOutError) {
      setError(`No se pudo cerrar sesión: ${signOutError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const saveHeroImage = async (image, upload = false) => {
    if (!supabase) return
    setBusy(true)
    setHeroUploading(upload)
    setError('')
    try {
      const publicUrl = upload ? await subirImagenStorage(image, 'hero') : image
      const { error: saveError } = await supabase.from('configuracion')
        .upsert({ clave: 'hero_imagen', valor: publicUrl }, { onConflict: 'clave' })
      if (saveError) throw saveError
      setHeroImage(publicUrl)
      setNotice('Imagen principal actualizada.')
    } catch (saveError) {
      setError(`No se pudo guardar la imagen principal: ${saveError.message}`)
    } finally {
      setBusy(false)
      setHeroUploading(false)
    }
  }

  const readHeroImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    void saveHeroImage(file, true)
    event.target.value = ''
  }

  const saveProduct = async (product, imageFile) => {
    if (!supabase) return
    setBusy(true)
    setError('')
    try {
      const imageUrl = imageFile ? await subirImagenStorage(imageFile, 'productos') : product.imageUrl
      const savedProduct = { ...product, imageUrl }
      if (editingProduct) {
        const editableFields = toDatabaseProduct(savedProduct)
        delete editableFields.id
        delete editableFields.stock
        const { error: saveError } = await supabase.from('productos')
          .update(editableFields).eq('id', savedProduct.id)
        if (saveError) throw saveError
      } else {
        const { error: createError } = await supabase.rpc('crear_producto_con_stock', {
          p_producto: toDatabaseProduct(savedProduct),
        })
        if (createError) throw createError
      }
      setProducts((current) => current.some((item) => item.id === savedProduct.id)
        ? current.map((item) => item.id === savedProduct.id ? savedProduct : item)
        : [...current, savedProduct])
      setEditingProduct(false)
      setNotice(editingProduct ? 'Producto actualizado.' : 'Producto creado y stock inicial registrado.')
    } catch (saveError) {
      setError(`No se pudo guardar el producto: ${saveError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const deleteProduct = async (product) => {
    if (!supabase || !window.confirm(`¿Eliminar "${product.name}" del catálogo?`)) return
    setBusy(true)
    setError('')
    try {
      const { error: deleteError } = await supabase.rpc('eliminar_producto', { p_producto_id: String(product.id) })
      if (deleteError) throw deleteError
      await loadData()
      setNotice('Producto eliminado.')
    } catch (deleteError) {
      setError(`No se pudo eliminar ${product.name}: ${deleteError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const submitAdjustment = async ({ quantity, reason }) => {
    if (!supabase || !adjustingProduct) return
    setBusy(true)
    setError('')
    try {
      const { error: movementError } = await supabase.rpc('registrar_movimiento_inventario', {
        p_producto_id: String(adjustingProduct.id),
        p_tipo: adjustmentType,
        p_cantidad: quantity,
        p_motivo: reason,
      })
      if (movementError) throw movementError
      await loadData()
      setAdjustingProduct(null)
      setNotice(`Movimiento de ${adjustmentType} registrado.`)
    } catch (movementError) {
      setError(`No se pudo registrar el movimiento: ${movementError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    if (!supabase) return
    setBusy(true)
    setError('')
    try {
      const { error: statusError } = await supabase.rpc('actualizar_estado_pedido', {
        p_pedido_id: orderId,
        p_estado: status,
      })
      if (statusError) throw statusError
      await loadData()
      setNotice(status === 'cancelado'
        ? 'Pedido cancelado y stock devuelto al inventario.'
        : 'Estado del pedido actualizado.')
    } catch (statusError) {
      setError(`No se pudo cambiar el estado del pedido: ${statusError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const submitManualSale = async ({ customer, items, total }) => {
    if (!supabase) return
    setBusy(true)
    setError('')
    try {
      const orderItems = items.map((item) => {
        const prod = products.find((entry) => String(entry.id) === String(item.product.id))
        if (!prod) throw new Error(`No se encontró el producto ${item.product.name} en el inventario.`)

        return {
          id: prod.id,
          producto_id: String(prod.id),
          nombre: prod.name || prod.nombre,
          marca: prod.brand || prod.marca || '',
          imagen: prod.imageUrl || prod.imagen || '/logo.png',
          cantidad: Number(item.quantity ?? item.cantidad),
          precio: Number(prod.price ?? prod.precio),
        }
      })
      const { error: saleError } = await supabase.rpc('procesar_venta_manual', {
        p_cliente_nombre: customer.name.trim(),
        p_cliente_telefono: customer.phone.trim(),
        p_cliente_ciudad: customer.city.trim(),
        p_cliente_direccion: customer.address.trim(),
        p_metodo_pago: customer.payment,
        p_items: orderItems,
        p_total: total,
      })
      if (saleError) throw saleError
      await loadData()
      setManualSaleOpen(false)
      setNotice('Venta manual registrada y stock actualizado.')
    } catch (saleError) {
      setError(`No se pudo registrar la venta manual: ${saleError.message}`)
    } finally {
      setBusy(false)
    }
  }

  const syncOfficialCatalog = async () => {
    if (!supabase || !window.confirm('¿Sincronizar los datos del catálogo oficial sin sobrescribir el stock actual?')) return
    setBusy(true)
    setError('')
    try {
      const existingIds = new Set(products.map((product) => String(product.id)))
      for (const officialProduct of defaultProducts) {
        if (existingIds.has(String(officialProduct.id))) {
          const officialFields = toDatabaseProduct(officialProduct)
          delete officialFields.id
          delete officialFields.stock
          const { error: updateError } = await supabase.from('productos')
            .update(officialFields).eq('id', officialProduct.id)
          if (updateError) throw updateError
        } else {
          const { error: createError } = await supabase.rpc('crear_producto_con_stock', {
            p_producto: toDatabaseProduct(officialProduct),
          })
          if (createError) throw createError
        }
      }
      await loadData()
      setNotice('Catálogo sincronizado; el stock existente se conservó.')
    } catch (syncError) {
      setError(`No se pudo sincronizar el catálogo: ${syncError.message}`)
    } finally {
      setBusy(false)
    }
  }

  if (checkingSession) {
    return <main className="admin-panel-screen"><p role="status">Verificando acceso…</p></main>
  }

  if (!session) {
    return (
      <main className="admin-panel-screen">
        <form className="admin-panel-login" onSubmit={signIn}>
          <div className="admin-panel-login-topline">
            <a className="admin-panel-back" href="/"><ArrowLeft size={16} /> Volver a la tienda</a>
            <button className="theme-toggle-button" type="button" onClick={onToggleDarkMode} aria-label={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'} title={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
          <img src="/logo.png" alt="Makeup Aifos" />
          <span className="eyebrow">Área privada</span>
          <h1>Administración</h1>
          <label>Correo electrónico<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Contraseña<input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="admin-panel-error" role="alert">{error}</p>}
          <button className="admin-panel-primary" type="submit" disabled={busy || !isSupabaseConfigured}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</button>
        </form>
      </main>
    )
  }

  const tabs = [
    { id: 'resumen', title: 'Resumen', Icon: BarChart3 },
    { id: 'pedidos', title: 'Pedidos y Ventas', Icon: ClipboardList },
    { id: 'inventario', title: 'Inventario', Icon: Package },
    { id: 'movimientos', title: 'Kardex', Icon: TrendingUp },
  ]

  return (
    <main className="admin-panel-screen admin-panel-dashboard">
      <header className="admin-panel-header">
        <a className="admin-panel-brand" href="/"><img src="/logo.png" alt="" /><span>Makeup Aifos <small>Administración</small></span></a>
        <div><a className="admin-panel-secondary" href="/">Ver tienda</a><button className="admin-panel-secondary theme-toggle-button" type="button" onClick={onToggleDarkMode} aria-label={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'} title={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button><button className="admin-panel-secondary" onClick={signOut} disabled={busy}><LogOut size={15} /> Cerrar sesión</button></div>
      </header>
      <nav className="admin-panel-tabs" aria-label="Secciones de administración">
        {tabs.map(({ id, title, Icon }) => <button key={id} className={activeTab === id ? 'active' : ''} onClick={() => setActiveTab(id)}><Icon size={17} />{title}</button>)}
      </nav>
      {error && <p className="admin-panel-error" role="alert">{error}</p>}
      {notice && <p className="admin-panel-notice" role="status">{notice}</p>}
      {busy && <p className="admin-panel-loading" role="status">Procesando…</p>}

      {activeTab === 'resumen' && (
        <section className="admin-panel-section">
          <div className="admin-panel-title"><div><span className="eyebrow">Indicadores de la tienda</span><h1>Resumen y estadísticas</h1></div></div>
          <div className="admin-panel-stat-grid">
            <article><span>Vendido hoy</span><strong>{formatPrice(statistics.soldToday)}</strong><small>Pedidos no cancelados</small></article>
            <article><span>Vendido este mes</span><strong>{formatPrice(statistics.soldMonth)}</strong><small>Pedidos no cancelados</small></article>
            <article><span>Pedidos pendientes</span><strong>{statistics.pending}</strong><small>Por confirmar o entregar</small></article>
            <article><span>Unidades en inventario</span><strong>{statistics.inventory}</strong><small>{products.length} productos registrados</small></article>
          </div>
          <div className="admin-panel-low-stock">
            <h2>Alertas de stock bajo <span>{statistics.lowStock.length}</span></h2>
            {statistics.lowStock.length
              ? <ul>{statistics.lowStock.map((product) => <li key={product.id}><span>{product.name}</span><strong>{product.stock} unidades</strong></li>)}</ul>
              : <p>No hay productos con stock bajo.</p>}
          </div>
          <div className="admin-panel-top-products">
            <h2>Productos más vendidos</h2>
            {topSellingProducts.length
              ? <ol>{topSellingProducts.map((product, index) => (
                <li key={product.key}>
                  <span><b>{index + 1}. {product.name}</b><small>{product.quantity} {product.quantity === 1 ? 'unidad vendida' : 'unidades vendidas'}</small></span>
                  <strong>{formatPrice(product.revenue)}</strong>
                </li>
              ))}</ol>
              : <p>Aún no hay ventas registradas.</p>}
          </div>
        </section>
      )}

      {activeTab === 'pedidos' && (
        <section className="admin-panel-section">
          <div className="admin-panel-title">
            <div><span className="eyebrow">{orders.length} registros</span><h1>Pedidos y ventas</h1></div>
            <button className="admin-panel-primary" onClick={() => setManualSaleOpen(true)}>+ Registrar venta manual / local</button>
          </div>
          <div className="admin-panel-orders">
            {orders.map((order) => (
              <article className="admin-panel-order" key={order.id}>
                <div className="admin-panel-order-heading">
                  <div><span>{new Date(order.creado_en).toLocaleString('es-CO')}</span><h2>{order.cliente_nombre} <small>· {order.canal}</small></h2></div>
                  <strong>{formatPrice(order.total)}</strong>
                </div>
                <div className="admin-panel-order-customer">
                  <span><b>Teléfono:</b> {order.cliente_telefono}</span>
                  <span><b>Ciudad:</b> {order.cliente_ciudad}</span>
                  <span><b>Dirección:</b> {order.cliente_direccion}</span>
                  <span><b>Pago:</b> {order.metodo_pago}</span>
                </div>
                <ul className="admin-panel-order-items">
                  {(order.items || []).map((item, index) => {
                    const productId = item.id || item.producto_id
                    const prodEncontrado = products.find((product) => String(product.id) === String(productId))
                    const nombreReal = (item.nombre && item.nombre !== 'Producto' ? item.nombre : null)
                      || (item.name && item.name !== 'Producto' ? item.name : null)
                      || prodEncontrado?.name
                      || prodEncontrado?.nombre
                      || 'Producto'
                    const nombreMostrar = nombreReal === 'Producto'
                      ? (productId ? `Artículo ${productId}` : 'Artículo vendido')
                      : nombreReal
                    const cantidad = Number(item.cantidad || item.qty || 1)
                    const savedPrice = Number(item.precio ?? item.price ?? item.precio_unitario ?? 0)
                    const precioUnit = savedPrice || Number(prodEncontrado?.price ?? prodEncontrado?.precio ?? 0)
                    const marcaReal = item.marca || item.brand || prodEncontrado?.brand || prodEncontrado?.marca || ''
                    const imagenReal = item.imagen || item.image || item.imageUrl
                      || prodEncontrado?.imageUrl
                      || prodEncontrado?.imagen
                      || '/logo.png'

                    return (
                      <li className="admin-panel-order-product" key={`${order.id}-${productId || index}`}>
                        <img
                          className="admin-panel-order-product-image w-9 h-9 rounded-lg object-cover bg-white shrink-0"
                          src={imagenReal}
                          alt={`Foto de ${nombreMostrar}`}
                          onError={(event) => { event.currentTarget.src = '/logo.png' }}
                        />
                        <span className="admin-panel-order-product-copy">
                          <b>{nombreMostrar}</b>
                          <span>({cantidad} × {formatPrice(precioUnit)}){marcaReal ? ` · ${marcaReal}` : ''}</span>
                        </span>
                        <strong>{formatPrice(cantidad * precioUnit)}</strong>
                      </li>
                    )
                  })}
                </ul>
                <div className="admin-panel-order-footer">
                  <span className={`admin-panel-status status-${order.estado}`}>{displayStatus(order.estado)}</span>
                  <label>Estado<select aria-label={`Estado del pedido de ${order.cliente_nombre}`} disabled={busy || order.estado === 'cancelado'} value={order.estado} onChange={(event) => updateOrderStatus(order.id, event.target.value)}><option value="pendiente">Pendiente</option><option value="pagado_entregado">Pagado / Entregado</option><option value="cancelado">Cancelar pedido</option></select></label>
                </div>
              </article>
            ))}
            {!orders.length && <p className="admin-panel-empty">Aún no hay pedidos registrados.</p>}
          </div>
        </section>
      )}

      {activeTab === 'inventario' && (
        <>
          <section className="admin-panel-section">
            <div className="admin-panel-title"><div><span className="eyebrow">Portada de la tienda</span><h1>Imagen principal</h1></div></div>
            {heroImage && <img className="admin-panel-hero-preview" src={heroImage} alt="Vista previa de la imagen principal" />}
            <div className="admin-panel-actions">
              <label className="admin-panel-secondary admin-panel-file-control"><Camera size={15} /> {heroUploading ? 'Subiendo foto...' : 'Subir nueva foto de portada'}<input type="file" accept="image/*" disabled={busy} onChange={readHeroImage} /></label>
              <button className="admin-panel-secondary" disabled={busy} onClick={() => saveHeroImage('')}><RotateCcw size={15} /> Restaurar ilustración</button>
            </div>
          </section>
          <section className="admin-panel-section">
            <div className="admin-panel-title">
              <div><span className="eyebrow">{products.length} productos</span><h1>Inventario y entradas / salidas</h1></div>
              <button className="admin-panel-primary" onClick={() => setEditingProduct(null)}>+ Nuevo producto</button>
            </div>
            <div className="admin-panel-toolbar">
              <label className="admin-panel-search"><Search size={17} /><input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Buscar por nombre, marca o categoría" /></label>
              <button className="admin-panel-secondary" disabled={busy} onClick={syncOfficialCatalog}>Sincronizar catálogo oficial</button>
            </div>
            <div className="admin-panel-products">
              {filteredProducts.map((product) => (
                <article className="admin-panel-product" key={product.id}>
                  <div className="admin-panel-product-info">
                    {product.imageUrl
                      ? <img src={product.imageUrl} alt="" />
                      : <div className="admin-panel-product-placeholder" aria-hidden="true"><Package size={18} /></div>}
                    <div><strong className="admin-panel-product-name">{product.name}</strong><span>{product.brand} · {product.category}</span><small>{formatPrice(product.price)} · Stock {product.stock}</small></div>
                  </div>
                  <div className="admin-panel-row-actions">
                    <button className="admin-panel-secondary" disabled={busy} onClick={() => { setAdjustmentType('entrada'); setAdjustingProduct(product) }}><span className="admin-panel-action-mobile">+ Entrada</span><span className="admin-panel-action-desktop">Registrar Entrada</span></button>
                    <button className="admin-panel-secondary" disabled={busy || product.stock < 1} onClick={() => { setAdjustmentType('salida'); setAdjustingProduct(product) }}><span className="admin-panel-action-mobile">- Salida / Ajuste</span><span className="admin-panel-action-desktop">Registrar Salida / Ajuste</span></button>
                    <button className="admin-panel-secondary" disabled={busy} onClick={() => setEditingProduct(product)}>Editar</button>
                    <button className="admin-panel-danger" disabled={busy} onClick={() => deleteProduct(product)}><Trash2 size={15} /> Eliminar</button>
                  </div>
                </article>
              ))}
              {!filteredProducts.length && <p className="admin-panel-empty">{busy ? 'Cargando catálogo…' : 'No hay productos para mostrar.'}</p>}
            </div>
          </section>
        </>
      )}

      {activeTab === 'movimientos' && (
        <section className="admin-panel-section">
          <div className="admin-panel-title"><div><span className="eyebrow">{movements.length} registros</span><h1>Historial de movimientos · Kardex</h1></div></div>
          <div className="admin-panel-toolbar">
            <label className="admin-panel-search"><Search size={17} /><input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Buscar producto o motivo" /></label>
            <select className="admin-panel-filter" aria-label="Filtrar movimientos" value={movementFilter} onChange={(event) => setMovementFilter(event.target.value)}>
              <option value="todos">Todos los movimientos</option><option value="entradas">Entradas</option><option value="ventas">Ventas</option><option value="salidas">Salidas / Ajustes</option>
            </select>
          </div>
          <div className="admin-panel-kardex">
            <div className="admin-panel-kardex-head"><span>Fecha y hora</span><span>Producto / motivo</span><span>Tipo</span><span>Cantidad</span><span>Stock anterior → nuevo</span></div>
            {filteredMovements.filter((movement) => !productSearch.trim() || `${movement.producto_nombre} ${movement.motivo}`.toLowerCase().includes(productSearch.trim().toLowerCase())).map((movement) => {
              const isIncoming = ['entrada', 'devolucion', 'creacion'].includes(movement.tipo)
              return (
                <article className="admin-panel-kardex-row" key={movement.id}>
                  <time>{new Date(movement.creado_en).toLocaleString('es-CO')}</time>
                  <div><strong>{movement.producto_nombre}</strong><small>{movement.motivo}</small></div>
                  <span className={`admin-panel-movement-badge movement-${movement.tipo}`}>{movement.tipo === 'devolucion' ? 'Devolución' : movement.tipo === 'creacion' ? 'Creación' : movement.tipo}</span>
                  <strong className={isIncoming ? 'movement-positive' : 'movement-negative'}>{isIncoming ? '+' : '-'}{movement.cantidad}</strong>
                  <span>{movement.stock_anterior} → {movement.stock_nuevo}</span>
                </article>
              )
            })}
            {!filteredMovements.length && <p className="admin-panel-empty">No hay movimientos con este filtro.</p>}
          </div>
        </section>
      )}

      {editingProduct !== false && <ProductEditor key={editingProduct?.id || 'new-product'} product={editingProduct || null} onClose={() => setEditingProduct(false)} onSave={saveProduct} saving={busy} />}
      {adjustingProduct && <InventoryAdjustmentModal product={adjustingProduct} type={adjustmentType} onClose={() => setAdjustingProduct(null)} onSubmit={submitAdjustment} saving={busy} />}
      {manualSaleOpen && <ManualSaleModal products={products} onClose={() => setManualSaleOpen(false)} onSubmit={submitManualSale} saving={busy} />}
    </main>
  )
}

export default AdminPanel
