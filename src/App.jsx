import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  Camera,
  CreditCard,
  MessageCircle,
  Minus,
  Moon,
  PackageOpen,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Truck,
  X,
} from 'lucide-react'
import './App.css'
import { isSupabaseConfigured, supabase } from './lib/supabase.js'
import { categories, fromDatabaseProduct } from './lib/catalog.js'
import colombia from './data/colombia.js'
import useDarkMode from './hooks/useDarkMode.js'

const AdminPanel = lazy(() => import('./pages/AdminPanel.jsx'))

const formatPrice = (value) => `$${value.toLocaleString('es-CO')}`
const departmentOptions = [
  'Cundinamarca',
  'Bogotá D.C.',
  ...Object.keys(colombia)
    .filter((department) => !['Cundinamarca', 'Bogotá D.C.'].includes(department))
    .sort((left, right) => left.localeCompare(right, 'es')),
]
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

function ProductCard({ product, onAdd, onDetails }) {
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

function Storefront({ darkMode, onToggleDarkMode }) {
  const [catalog, setCatalog] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [databaseError, setDatabaseError] = useState('')
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [customer, setCustomer] = useState({ name: '', phone: '', department: '', municipality: '', address: '', payment: 'Nequi' })
  const [heroImage, setHeroImage] = useState('')
  const [orderSubmitting, setOrderSubmitting] = useState(false)
  const [orderError, setOrderError] = useState('')

  const refreshProducts = useCallback(async () => {
    if (!supabase) throw new Error('No hay conexión con Supabase.')
    const { data: productRows, error: productError } = await supabase.from('productos').select('*')
    if (productError) throw productError
    const rows = productRows || []
    setCatalog(rows.map(fromDatabaseProduct))
    setDatabaseError(rows.length ? '' : 'El catálogo aún no está disponible.')
    return rows
  }, [])

  useEffect(() => {
    let active = true
    const loadSupabaseData = async () => {
      if (!isSupabaseConfigured || !supabase) {
        setDatabaseError('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para conectar el catálogo.')
        setCatalogLoading(false)
        return
      }

      try {
        await refreshProducts()
        const { data: heroConfig, error: heroConfigError } = await supabase
          .from('configuracion')
          .select('valor')
          .eq('clave', 'hero_imagen')
          .maybeSingle()
        if (heroConfigError) throw heroConfigError
        if (active) {
          const heroUrl = heroConfig?.valor || ''
          setHeroImage(/^(data|blob):/i.test(heroUrl) ? '' : heroUrl)
        }
      } catch (error) {
        if (active) setDatabaseError(`No se pudo cargar la información de Supabase: ${error.message}`)
      } finally {
        if (active) setCatalogLoading(false)
      }
    }

    loadSupabaseData()
    return () => { active = false }
  }, [refreshProducts])

  const filteredProducts = useMemo(() => catalog.filter((product) => {
    const matchesCategory = activeCategory === 'Todos' || product.category === activeCategory
    const query = search.toLowerCase().trim()
    const matchesSearch = !query || `${product.name} ${product.brand}`.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  }), [activeCategory, search, catalog])

  const itemCount = cart.reduce((total, item) => total + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryCity = `${customer.municipality}, ${customer.department}`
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

  const openWhatsApp = async () => {
    if (!cart.length || hasUnavailableCartItems || orderSubmitting) return
    if (!supabase) {
      setOrderError('No se pudo registrar el pedido: la tienda no está conectada con Supabase.')
      return
    }
    if (!customer.name.trim() || !customer.phone.trim() || !customer.department || !customer.municipality || !customer.address.trim()) {
      setOrderError('Completa tu nombre, teléfono, departamento, municipio y dirección para continuar.')
      return
    }

    const itemLines = cart.map((item) => `• ${item.quantity}x ${item.name} (${formatPrice(item.price * item.quantity)})`).join('\n')
    const whatsappWindow = window.open('about:blank', '_blank')
    setOrderSubmitting(true)
    setOrderError('')
    try {
      const { data: orderId, error: orderError } = await supabase.rpc('procesar_venta_web', {
        p_cliente_nombre: customer.name.trim(),
        p_cliente_telefono: customer.phone.trim(),
        p_cliente_ciudad: deliveryCity,
        p_cliente_direccion: customer.address.trim(),
        p_metodo_pago: customer.payment,
        p_items: cart.map((item) => ({
          id: item.id,
          producto_id: String(item.id),
          nombre: item.name || item.nombre,
          cantidad: item.quantity || item.qty || item.cantidad,
          precio: item.price || item.precio,
        })),
        p_total: total,
      })
      if (orderError) throw orderError

      const message = `Hola Makeup Aifos ✨\n\nPedido #${orderId}:\n${itemLines}\n\nTotal: ${formatPrice(total)}\nNombre: ${customer.name}\nTeléfono: ${customer.phone}\nCiudad: ${deliveryCity}\nDirección: ${customer.address}\nMétodo de pago: ${customer.payment}`
      const whatsappUrl = `https://wa.me/573135960228?text=${encodeURIComponent(message)}`
      try {
        await refreshProducts()
      } catch (refreshError) {
        setDatabaseError(`Pedido registrado, pero no se pudo actualizar el catálogo: ${refreshError.message}`)
      }
      setCart([])
      setIsCartOpen(false)
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.location.href = whatsappUrl
      } else {
        window.location.assign(whatsappUrl)
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close()
      setOrderError(`No se pudo registrar el pedido. No se abrió WhatsApp: ${error.message}`)
    } finally {
      setOrderSubmitting(false)
    }
  }

  return (
    <div className={`app-shell${itemCount > 0 ? ' has-floating-cart' : ''}`}>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" aria-label="Makeup Aifos inicio">
            <img className="brand-logo" src="/logo.png?v=2" alt="Logo Makeup aifos" />
            <span><strong>Makeup <i>aifos</i></strong><small>Cuidado Facial <b>&</b> Skincare</small></span>
          </a>
          <div className="header-actions">
            <a className="instagram-pill" href="https://instagram.com/makeup_aifos" target="_blank" rel="noopener noreferrer" aria-label="Visita nuestro Instagram @makeup_aifos">
              <svg className="instagram-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <circle cx="17.5" cy="6.8" r="1.2" fill="currentColor" />
              </svg>
              <span className="instagram-label">@makeup_aifos</span>
            </a>
            <button className="theme-toggle-button" type="button" onClick={onToggleDarkMode} aria-label={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'} title={darkMode ? 'Activar modo claro' : 'Activar modo oscuro'}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="header-cart" onClick={() => setIsCartOpen(true)} aria-label={`Abrir pedido, ${itemCount} artículos`}>
              <ShoppingBag size={20} /><span>{itemCount}</span>
            </button>
          </div>
        </div>
      </header>
      {databaseError && <div className="database-notice" role="alert">{databaseError}</div>}

      <main>
        <section className="hero-band">
          <div className="hero-section">
            <div className="hero-copy">
              <span className="eyebrow"><Sparkles size={14} /> Tu ritual, tu momento</span>
              <h1>Tu piel merece<br /><em>sentirse increíble.</em></h1>
              <p>Descubre productos seleccionados para consentir tu piel todos los días.</p>
              <a className="hero-cta" href="#catalogo">Explorar catálogo <ArrowRight size={17} /></a>
            </div>
            <div className="hero-art hero-art-panel" aria-hidden={!heroImage}>
              {heroImage ? <img className="hero-custom-image" src={heroImage} alt="Imagen principal Makeup Aifos" /> : <>
                <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
                <span className="hero-sticker">skin<br />first</span>
                <div className="hero-product hero-product-main"><div className="hero-cap" /><span>bioaqua<br /><small>rice</small></span></div>
                <div className="hero-product hero-product-small"><div className="hero-cap" /><span>aifos<br /><small>glow</small></span></div>
                <div className="hero-leaf">✦</div>
              </>}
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
            <div className="search-box"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar producto o marca..." aria-label="Buscar producto o marca" />{search && <button onClick={() => setSearch('')} aria-label="Limpiar búsqueda"><X size={15} /></button>}</div>
          </div>
          <div className="category-tabs" role="tablist">
            {categories.map((category) => <button key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} role="tab" aria-selected={activeCategory === category}>{category}</button>)}
          </div>
          <div className="results-meta"><span>{filteredProducts.length} productos</span><button>Más vendidos <ChevronDown size={15} /></button></div>
          {filteredProducts.length ? <div className="product-grid">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} onDetails={setSelectedProduct} />)}</div> : !catalogLoading && !databaseError && <div className="empty-results"><Search size={32} /><h3>No encontramos ese producto</h3><p>Prueba con otra búsqueda o categoría.</p></div>}
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-column footer-brand-column">
          <a className="brand" href="/" aria-label="Makeup Aifos inicio">
            <img className="brand-logo" src="/logo.png?v=2" alt="Logo Makeup aifos" />
            <span><strong>Makeup <i>aifos</i></strong><small>Cuidado Facial & Skincare</small></span>
          </a>
          <p>Pequeños rituales, grandes cambios. Cuidado facial para acompañarte todos los días.</p>
          <a className="footer-social-link" href="https://instagram.com/makeup_aifos" target="_blank" rel="noreferrer"><Camera size={17} /> @makeup_aifos</a>
        </div>
        <div className="footer-column">
          <h2>Métodos de pago</h2>
          <div className="payment-badges">
            <span><CreditCard size={16} /> Nequi</span>
            <span><CreditCard size={16} /> Daviplata</span>
            <span><Banknote size={16} /> Efectivo</span>
          </div>
          <p>Efectivo disponible para entregas locales contra entrega.</p>
        </div>
        <div className="footer-column">
          <h2>Horarios y cobertura</h2>
          <p><strong>Lunes a sábado</strong><br />9:00 a. m. – 7:00 p. m.</p>
          <p>Envíos nacionales y entregas locales.</p>
          <a className="footer-social-link" href="https://wa.me/573135960228" target="_blank" rel="noreferrer">Pedidos por WhatsApp <ArrowRight size={16} /></a>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} Makeup Aifos · Cuidado Facial & Skincare</div>
      </footer>

      <a
        className="floating-whatsapp"
        href={`https://wa.me/573135960228?text=${encodeURIComponent('Hola Makeup Aifos, tengo una consulta sobre un producto')}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Escríbenos por WhatsApp"
        title="Escríbenos por WhatsApp"
      >
        <MessageCircle size={23} strokeWidth={2.2} />
      </a>

      {itemCount > 0 && <button className="floating-cart" onClick={() => setIsCartOpen(true)}><ShoppingBag size={20} /><span>Mi pedido · {itemCount} {itemCount === 1 ? 'artículo' : 'artículos'}</span><b>{formatPrice(total)}</b></button>}

      {selectedProduct && <ProductDetailsModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={(product) => { addToCart(product); setIsCartOpen(true) }} />}
      {isCartOpen && <div className="modal-backdrop cart-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setIsCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Tu pedido"><div className="drawer-heading"><div className="drawer-brand"><img className="brand-logo drawer-order-logo w-11 h-11 rounded-full object-contain shrink-0 border border-purple-200" style={{ width: '44px', height: '44px', minWidth: '44px' }} src="/logo.png?v=2" alt="Logo Makeup aifos" /><div className="drawer-title"><span className="drawer-eyebrow">MAKEUP AIFOS</span><h2>Tu pedido <span>({itemCount})</span></h2></div></div><button className="modal-close drawer-close shrink-0" onClick={() => setIsCartOpen(false)} aria-label="Cerrar"><X size={20} /></button></div>{cart.length ? <><div className="cart-items">{cart.map((item) => <CartItem key={item.id} item={item} maxStock={catalog.find((product) => product.id === item.id)?.stock || 0} onChange={changeQuantity} />)}</div>{hasUnavailableCartItems && <p className="stock-warning">Algunas cantidades superan el stock actual. Ajusta tu pedido antes de continuar.</p>}<div className="checkout-form"><h3>Datos de entrega</h3>{orderError && <p className="admin-panel-error" role="alert">{orderError}</p>}<label>Nombre<input required autoComplete="name" value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="¿Cómo te llamas?" /></label><label>Teléfono<input required type="tel" autoComplete="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} placeholder="Tu número de contacto" /></label><label>Departamento<select required autoComplete="address-level1" value={customer.department} onChange={(event) => setCustomer({ ...customer, department: event.target.value, municipality: '' })}><option value="">Selecciona un departamento</option>{departmentOptions.map((department) => <option value={department} key={department}>{department}</option>)}</select></label><label>Municipio / Ciudad<select required autoComplete="address-level2" disabled={!customer.department} value={customer.municipality} onChange={(event) => setCustomer({ ...customer, municipality: event.target.value })}><option value="">Selecciona un municipio</option>{(colombia[customer.department] || []).map((municipality) => <option value={municipality} key={municipality}>{municipality}</option>)}</select></label><label>Dirección<input required autoComplete="street-address" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="Dirección de entrega" /></label><label>Método de pago<select value={customer.payment} onChange={(event) => setCustomer({ ...customer, payment: event.target.value })}><option value="Nequi">Nequi · 313 596 0228</option><option value="Efectivo">Efectivo contraentrega</option></select></label></div><div className="cart-total"><span>Total a pagar</span><strong>{formatPrice(total)}</strong></div><button className="whatsapp-button" disabled={hasUnavailableCartItems || orderSubmitting} onClick={openWhatsApp}>{orderSubmitting ? 'Registrando pedido...' : 'Hacer Pedido por WhatsApp'} <ArrowRight size={18} /></button><p className="whatsapp-note">Te llevaremos a WhatsApp para confirmar tu pedido.</p></> : <div className="empty-cart"><PackageOpen size={42} /><h3>Tu pedido está vacío</h3><p>Agrega tus favoritos y empieza tu ritual.</p><button className="add-button" onClick={() => setIsCartOpen(false)}>Ver catálogo <ArrowRight size={16} /></button></div>}</aside></div>}
    </div>
  )
}

function App() {
  const { darkMode, toggleDarkMode } = useDarkMode()
  return window.location.pathname.replace(/\/+$/, '') === '/admin'
    ? <Suspense fallback={<main className="admin-panel-screen"><p role="status">Cargando administración…</p></main>}><AdminPanel darkMode={darkMode} onToggleDarkMode={toggleDarkMode} /></Suspense>
    : <Storefront darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
}

export default App
