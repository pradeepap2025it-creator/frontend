import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  CircleUserRound,
  Eye,
  EyeOff,
  Heart,
  ImagePlus,
  LayoutDashboard,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import './App.css'

const API_BASE_URL = 'https://backendd-vx72.onrender.com'
const TOKEN_KEY = 'backendd_store_token'
const api = axios.create({ baseURL: API_BASE_URL, timeout: 20000 })

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event('backendd:unauthorized'))
    }
    return Promise.reject(error)
  },
)

function decodeToken(token) {
  try {
    const payload = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/')
    if (!payload) return null
    const claims = JSON.parse(window.atob(payload))
    if (!claims.sub || !claims.role || !claims.useremail) return null
    return claims
  } catch {
    return null
  }
}

const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = sessionStorage.getItem(TOKEN_KEY)
    return stored && decodeToken(stored) ? stored : null
  })
  const user = useMemo(() => (token ? decodeToken(token) : null), [token])

  const login = useCallback((nextToken) => {
    const claims = decodeToken(nextToken)
    if (!claims) throw new Error('The server returned an invalid sign-in token.')
    sessionStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken(null)
  }, [])

  useEffect(() => {
    window.addEventListener('backendd:unauthorized', logout)
    return () => window.removeEventListener('backendd:unauthorized', logout)
  }, [logout])

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

function useAuth() {
  return useContext(AuthContext)
}

function apiMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = error.response?.status
  const serverMessage = error.response?.data?.msg
  if (status === 401) return serverMessage || 'Your session has ended. Please sign in again.'
  if (status === 403) return 'You do not have permission to do that.'
  if (status === 404) return serverMessage || 'That product could not be found.'
  if (status >= 500) return 'The store service is having trouble. Please try again shortly.'
  if (status === 429) return 'Too many requests. Please wait a moment and try again.'
  if (serverMessage) return serverMessage
  if (error.code === 'ECONNABORTED') return 'The request took too long. Please try again.'
  if (!error.response) return 'Could not reach the store. Check your connection and try again.'
  return fallback
}

function useCatalog(enabled = true) {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadProducts = useCallback(async () => {
    if (!enabled || !user) {
      setProducts([])
      setLoading(false)
      setError('')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/products', { params: { maxlimit: 20 } })
      if (!Array.isArray(data)) throw new Error('The catalog response was not a product list.')
      setProducts(data)
    } catch (requestError) {
      setError(requestError.message === 'The catalog response was not a product list.'
        ? requestError.message
        : apiMessage(requestError, 'Could not load products.'))
    } finally {
      setLoading(false)
    }
  }, [enabled, user])

  useEffect(() => {
    const timer = window.setTimeout(loadProducts, 0)
    return () => window.clearTimeout(timer)
  }, [loadProducts])

  return { products, loading, error, reload: loadProducts }
}

function App() {
  return (
    <AuthProvider>
      <div className="app-shell">
        <Header />
        <main className="min-h-screen">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<BuyerDashboard />} />
              <Route path="/seller" element={<SellerDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  )
}

function Header() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const dashboardPath = user?.role === 'seller' ? '/seller' : user?.role === 'admin' ? '/admin' : '/dashboard'
  const closeMenu = () => setMenuOpen(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Vela home">
          <span className="brand-mark"><ShoppingBag size={19} strokeWidth={2.2} /></span>
          <span className="brand-name">vela<span>.</span></span>
        </Link>
        <button className="mobile-menu-button" type="button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/products" onClick={closeMenu}>Shop</NavLink>
          {user && <NavLink to={dashboardPath} onClick={closeMenu}>My space</NavLink>}
          <div className="nav-actions">
            {user ? (
              <>
                <Link className="user-chip" to={dashboardPath} onClick={closeMenu}>
                  <CircleUserRound size={17} />
                  <span>{user.useremail}</span>
                  <ChevronDown size={14} />
                </Link>
                <button className="button button-outline button-small" type="button" onClick={() => { closeMenu(); handleLogout() }}>
                  <LogOut size={15} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link className="login-link" to="/login" onClick={closeMenu}>Log in</Link>
                <Link className="button button-dark button-small" to="/register" onClick={closeMenu}>Create account <ArrowRight size={15} /></Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" to="/">
            <span className="brand-mark"><ShoppingBag size={19} /></span>
            <span className="brand-name">vela<span>.</span></span>
          </Link>
          <p>Thoughtful finds, from independent sellers to your everyday.</p>
        </div>
        <div className="footer-links">
          <span className="footer-label">Explore</span>
          <Link to="/products">Shop the catalog</Link>
          <Link to="/register">Become a seller</Link>
          <Link to="/login">Your account</Link>
        </div>
        <div className="footer-note">
          <span className="footer-label">A little note</span>
          <p>Product details come from the live catalog. Checkout and orders are not available through this API.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Vela</span>
        <span>Made for good finds.</span>
      </div>
    </footer>
  )
}

function HomePage() {
  const { user } = useAuth()
  const { products, loading, error, reload } = useCatalog()

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE EVERYDAY, ELEVATED</div>
          <h1>Find your next<br /><span>favourite thing.</span></h1>
          <p>A considered collection of pieces worth keeping. Discover products from the people who make and sell them.</p>
          <div className="hero-actions">
            <Link className="button button-accent" to="/products">Explore the shop <ArrowRight size={17} /></Link>
            {!user && <Link className="button button-quiet" to="/register">Join the community <ArrowDownRight size={16} /></Link>}
          </div>
          <div className="hero-footnote"><ShieldCheck size={16} /> A real catalog, managed by real sellers</div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo" role="img" aria-label="A calm, sunlit modern interior" />
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-sticker"><Sparkles size={16} /><span>GOOD THINGS<br />LIVE HERE</span></div>
          <div className="hero-image-caption"><span>01 / DISCOVER</span><span>Find a little inspiration</span></div>
        </div>
        <div className="hero-index">EDITION / 01</div>
      </section>

      <section className="value-strip">
        <div><BadgeCheck size={20} /><span>Seller-managed product listings</span></div>
        <div><LockKeyhole size={19} /><span>Secure account access</span></div>
        <div><Heart size={20} /><span>Made for considered shopping</span></div>
      </section>

      <section className="section catalog-preview">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE LIVE COLLECTION</div>
            <h2>Find something <span>to love.</span></h2>
          </div>
          <Link className="text-link" to="/products">View the catalog <ArrowRight size={16} /></Link>
        </div>
        {error ? <ErrorPanel message={error} onRetry={reload} /> : null}
        {loading ? <ProductGridSkeleton count={4} /> : null}
        {!loading && !error && !user ? (
          <CatalogGate />
        ) : null}
        {!loading && !error && user && products.length === 0 ? (
          <EmptyState title="A fresh canvas." message="There are no products in the catalog yet. Check back when sellers have added their first finds." />
        ) : null}
        {!loading && !error && products.length > 0 ? (
          <ProductGrid products={products.slice(0, 4)} />
        ) : null}
      </section>

      <section className="seller-callout">
        <div className="seller-art"><div className="seller-art-circle"><Store size={39} /></div><div className="seller-art-spark">✳</div></div>
        <div className="seller-copy">
          <span className="eyebrow">FOR INDEPENDENT SELLERS</span>
          <h2>Your next great find<br />could be <em>theirs.</em></h2>
          <p>Bring your products to a thoughtful community. Create a seller account and manage your own listings.</p>
          <Link className="button button-white" to="/register">Start selling <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  )
}

function CatalogGate() {
  return (
    <div className="catalog-gate">
      <div className="gate-icon"><LockKeyhole size={20} /></div>
      <div>
        <strong>The collection is waiting for you.</strong>
        <p>Sign in to browse the live product catalog.</p>
      </div>
      <Link className="button button-dark button-small" to="/login">Sign in to shop <ArrowRight size={15} /></Link>
    </div>
  )
}

function ProductsPage() {
  const { user } = useAuth()
  const { products, loading, error, reload } = useCatalog()
  const [query, setQuery] = useState('')
  const filtered = products.filter((product) => product.title?.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="eyebrow">THE BACKENDD COLLECTION</div>
        <h1>Shop the <span>catalog.</span></h1>
        <p>Browse current listings from the Vela seller community.</p>
      </div>
      <div className="catalog-toolbar">
        <label className="search-field">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." aria-label="Search products" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}
        </label>
        <div className="filter-unavailable" title="Product categories are not included in the catalog API">
          <span>Category filter</span><span className="unavailable-label">Not available</span>
        </div>
      </div>
      <p className="catalog-hint">Category filters and currency aren't provided by the store API; prices are shown as numeric values.</p>
      {error && <ErrorPanel message={error} onRetry={reload} />}
      {loading && <ProductGridSkeleton count={8} />}
      {!loading && !error && !user && <CatalogGate />}
      {!loading && !error && user && filtered.length === 0 && (
        <EmptyState
          title={products.length ? 'No matches this time.' : 'The catalog is taking shape.'}
          message={products.length ? 'Try another search to find what you’re looking for.' : 'There are no products available right now. Please check back later.'}
        />
      )}
      {!loading && !error && filtered.length > 0 && <ProductGrid products={filtered} />}
      <div className="catalog-count">{products.length > 0 && !loading ? `Showing ${filtered.length} of ${products.length} catalog products` : ''}</div>
    </section>
  )
}

function ProductGrid({ products }) {
  return <div className="product-grid">{products.map((product) => <ProductCard key={product._id || product.id} product={product} />)}</div>
}

function ProductCard({ product }) {
  const productId = product._id || product.id
  return (
    <Link className="product-card" to={`/products/${productId}`}>
      <div className="product-image-wrap">
        {product.image ? <img src={product.image} alt={product.title} loading="lazy" /> : <div className="product-no-image"><ImagePlus size={27} /></div>}
        <span className="product-tag">IN THE STORE</span>
        <span className="product-open" aria-label="View product"><ArrowRight size={17} /></span>
      </div>
      <div className="product-card-copy">
        <h3>{product.title}</h3>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
    </Link>
  )
}

function ProductGridSkeleton({ count = 4 }) {
  return <div className="product-grid" aria-label="Loading products">{Array.from({ length: count }, (_, index) => (
    <div className="skeleton-card" key={index}><div className="skeleton-image" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>
  ))}</div>
}

function ProductDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !id) return undefined
    let active = true
    const timer = window.setTimeout(() => {
      setLoading(true)
      setError('')
      api.get('/product', { params: { pid: id } })
        .then(({ data }) => { if (active) setProduct(data) })
        .catch((requestError) => { if (active) setError(apiMessage(requestError)) })
        .finally(() => { if (active) setLoading(false) })
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [id, user])

  if (!user) return <section className="page-wrap"><CatalogGate /></section>
  if (loading) return <section className="page-wrap"><ProductGridSkeleton count={1} /></section>
  if (error) return <section className="page-wrap"><ErrorPanel message={error} /></section>
  if (!product) return <section className="page-wrap"><EmptyState title="Product not found." message="This listing may have been removed from the catalog." /></section>

  return (
    <section className="page-wrap">
      <Link className="back-link" to="/products"><ArrowLeft size={15} /> Back to the catalog</Link>
      <div className="product-detail">
        <div className="detail-image">{product.image ? <img src={product.image} alt={product.title} /> : <div className="product-no-image"><ImagePlus size={32} /></div>}</div>
        <div className="detail-copy">
          <div className="eyebrow">BACKENDD STORE LISTING</div>
          <h1>{product.title}</h1>
          <div className="detail-price">{formatPrice(product.price)}</div>
          <p>Listed by a Vela seller. Product information shown here comes directly from the live catalog. The API does not specify a currency.</p>
          <div className="detail-meta"><Check size={16} /> Available in the seller catalog</div>
          <Link className="button button-dark" to="/products">Continue browsing <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  )
}

function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const dashboardPath = user?.role === 'seller' ? '/seller' : user?.role === 'admin' ? '/admin' : '/dashboard'

  if (user) return <Navigate to={dashboardPath} replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/api/login', { email: email.trim(), password })
      if (!data.token) throw new Error(data.msg || 'The server did not return a sign-in token.')
      login(data.token)
      navigate(location.state?.from?.pathname || '/products', { replace: true })
    } catch (requestError) {
      setError(requestError.message === 'The server did not return a sign-in token.'
        ? requestError.message
        : apiMessage(requestError, 'Unable to sign in. Please check your details.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title={<>Good to<br /><span>see you.</span></>}
      description="Sign in to explore the live catalog and manage your Vela account."
      ornament="02 / RETURN"
    >
      <div className="auth-card">
        <div className="auth-card-heading"><span className="eyebrow">YOUR ACCOUNT</span><h2>Sign in</h2><p>Enter your details to continue.</p></div>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={submit}>
          <label>Email address
            <input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </label>
          <label>Password
            <span className="password-input">
              <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </span>
          </label>
          <button className="button button-dark form-submit" type="submit" disabled={loading}>
            {loading ? <><LoaderCircle className="spin" size={17} /> Signing in...</> : <>Sign in <ArrowRight size={16} /></>}
          </button>
        </form>
        <p className="auth-switch">New to Vela? <Link to="/register">Create an account</Link></p>
        <div className="auth-security"><LockKeyhole size={14} /> Your password is sent securely over HTTPS.</div>
      </div>
    </AuthLayout>
  )
}

function RegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const passwordValid = password.length >= 8 && password.length <= 72 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password)

  if (user) return <Navigate to={user.role === 'seller' ? '/seller' : user.role === 'admin' ? '/admin' : '/dashboard'} replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const { data } = await api.post('/api/register', { username: username.trim(), email: email.trim(), password, role })
      setSuccess(data.msg || 'Registration complete. Please sign in.')
      window.setTimeout(() => navigate('/login', { replace: true }), 900)
    } catch (requestError) {
      setError(apiMessage(requestError, 'Unable to create your account. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="MAKE YOURSELF AT HOME"
      title={<>A better way<br />to <span>find your thing.</span></>}
      description="Create an account to browse the catalog or share your own products with the Vela community."
      ornament="03 / JOIN US"
    >
      <div className="auth-card register-card">
        <div className="auth-card-heading"><span className="eyebrow">GET STARTED</span><h2>Create account</h2><p>Just the essentials to get you going.</p></div>
        {error && <div className="form-alert" role="alert">{error}</div>}
        {success && <div className="form-success" role="status"><Check size={16} /> {success}</div>}
        <form className="auth-form" onSubmit={submit}>
          <label>Username
            <input type="text" autoComplete="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_]+" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. alex_studio" />
            <span className="field-note">3–30 characters; letters, numbers and underscores.</span>
          </label>
          <label>Email address
            <input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          </label>
          <label>Password
            <span className="password-input">
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a strong password" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </span>
            <span className={`field-note ${password && !passwordValid ? 'field-note-error' : ''}`}>Use 8+ characters with an uppercase letter, lowercase letter and number.</span>
          </label>
          <fieldset className="role-picker">
            <legend>I’m here to...</legend>
            <label className={`role-option ${role === 'buyer' ? 'selected' : ''}`}>
              <input type="radio" name="role" value="buyer" checked={role === 'buyer'} onChange={() => setRole('buyer')} />
              <span className="role-icon"><ShoppingBag size={18} /></span>
              <span><strong>Discover</strong><small>Browse the catalog</small></span>
              {role === 'buyer' && <Check className="role-check" size={16} />}
            </label>
            <label className={`role-option ${role === 'seller' ? 'selected' : ''}`}>
              <input type="radio" name="role" value="seller" checked={role === 'seller'} onChange={() => setRole('seller')} />
              <span className="role-icon"><Store size={18} /></span>
              <span><strong>Sell</strong><small>Manage my products</small></span>
              {role === 'seller' && <Check className="role-check" size={16} />}
            </label>
          </fieldset>
          <button className="button button-dark form-submit" type="submit" disabled={loading || !passwordValid}>
            {loading ? <><LoaderCircle className="spin" size={17} /> Creating account...</> : <>Create account <ArrowRight size={16} /></>}
          </button>
        </form>
        <p className="auth-switch">Already part of the store? <Link to="/login">Sign in</Link></p>
        <div className="auth-security"><LockKeyhole size={14} /> Passwords are protected by the store service.</div>
      </div>
    </AuthLayout>
  )
}

function AuthLayout({ eyebrow, title, description, ornament, children }) {
  return (
    <section className="auth-layout">
      <div className="auth-side">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="auth-ornament"><div className="auth-orbit"><Sparkles size={26} /></div><span>{ornament}</span></div>
      </div>
      <div className="auth-panel">{children}</div>
    </section>
  )
}

function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />
}

function BuyerDashboard() {
  const { user } = useAuth()
  if (user.role === 'seller') return <Navigate to="/seller" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return (
    <section className="page-wrap dashboard-page">
      <DashboardWelcome user={user} eyebrow="YOUR SPACE" title="A little room for your good finds." />
      <ProfileCard user={user} />
      <div className="section-heading compact-heading"><div><div className="eyebrow">FROM THE LIVE CATALOG</div><h2>Explore the <span>latest.</span></h2></div><Link className="text-link" to="/products">Browse all <ArrowRight size={16} /></Link></div>
      <CatalogSection />
    </section>
  )
}

function DashboardWelcome({ user, eyebrow, title }) {
  return (
    <div className="dashboard-welcome">
      <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>Signed in as <strong>{user.useremail}</strong></p></div>
      <div className="dashboard-avatar"><CircleUserRound size={30} /><span>{user.role}</span></div>
    </div>
  )
}

function ProfileCard({ user }) {
  return (
    <div className="profile-card">
      <div className="profile-icon"><CircleUserRound size={23} /></div>
      <div><span className="eyebrow">ACCOUNT PROFILE</span><h3>{user.useremail}</h3><p>Your account is registered as a <strong>{user.role}</strong>.</p></div>
      <div className="profile-badge"><ShieldCheck size={16} /> {user.role} account</div>
    </div>
  )
}

function CatalogSection() {
  const { user } = useAuth()
  const { products, loading, error, reload } = useCatalog()
  if (error) return <ErrorPanel message={error} onRetry={reload} />
  if (loading) return <ProductGridSkeleton count={4} />
  if (!user) return <CatalogGate />
  if (!products.length) return <EmptyState title="No products just yet." message="When sellers add products to the live catalog, you’ll find them here." />
  return <ProductGrid products={products.slice(0, 4)} />
}

function SellerDashboard() {
  const { user } = useAuth()
  const { products, loading, error, reload } = useCatalog()
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const [bulkAdding, setBulkAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const [mutationError, setMutationError] = useState('')
  const [busyId, setBusyId] = useState('')
  const mine = products.filter((product) => product.sellerId === user.sub)

  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role !== 'seller') return <AccessDenied />

  const saveProduct = async (values) => {
    setMutationError('')
    setNotice('')
    try {
      if (editing) {
        await api.patch(`/product/${editing._id}`, values)
        setNotice('Your product was updated.')
      } else {
        await api.post('/products', values)
        setNotice('Your product was added to the catalog.')
      }
      setEditing(null)
      setAdding(false)
      setBulkAdding(false)
      await reload()
    } catch (requestError) {
      setMutationError(apiMessage(requestError, 'We could not save this product.'))
    }
  }

  const importProducts = async (items) => {
    setMutationError('')
    setNotice('')
    try {
      const { data } = await api.post('/bulkproducts', items)
      if (typeof data.count !== 'number') throw new Error('The server returned an unexpected import response.')
      setNotice(`${data.count} ${data.count === 1 ? 'product was' : 'products were'} added to the catalog.`)
      setBulkAdding(false)
      await reload()
    } catch (requestError) {
      setMutationError(requestError.message === 'The server returned an unexpected import response.'
        ? requestError.message
        : apiMessage(requestError, 'We could not import these products.'))
    }
  }

  const deleteProduct = async (product) => {
    if (!window.confirm(`Remove "${product.title}" from your catalog?`)) return
    setBusyId(product._id)
    setMutationError('')
    setNotice('')
    try {
      await api.delete(`/product/${product._id}`)
      setNotice('The product was removed from your catalog.')
      await reload()
    } catch (requestError) {
      setMutationError(apiMessage(requestError, 'We could not remove this product.'))
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="page-wrap dashboard-page">
      <DashboardWelcome user={user} eyebrow="SELLER STUDIO" title="Your shop, your way." />
      <div className="seller-stats">
        <div><span className="stat-icon"><Package size={18} /></span><span className="stat-number">{mine.length}</span><span className="stat-caption">Your active listings</span></div>
        <div><span className="stat-icon"><ShieldCheck size={18} /></span><span className="stat-number">Seller</span><span className="stat-caption">Account role</span></div>
        <div className="seller-stat-cta"><div><strong>Ready for a new listing?</strong><span>Add one product or import a batch.</span></div><div className="seller-cta-actions"><button className="button button-accent button-small" type="button" onClick={() => { setAdding(true); setEditing(null); setBulkAdding(false) }}><Plus size={16} /> Add product</button><button className="button button-outline button-small" type="button" onClick={() => { setBulkAdding(true); setAdding(false); setEditing(null) }}><Upload size={15} /> Bulk import</button></div></div>
      </div>
      {notice && <div className="form-success notice"><Check size={16} /> {notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}
      {mutationError && <div className="form-alert notice" role="alert">{mutationError}</div>}
      {(adding || editing) && <ProductForm product={editing} onSave={saveProduct} onCancel={() => { setAdding(false); setEditing(null) }} />}
      {bulkAdding && <BulkProductForm onSave={importProducts} onCancel={() => setBulkAdding(false)} />}
      <div className="section-heading compact-heading"><div><div className="eyebrow">YOUR INVENTORY</div><h2>Product <span>listings.</span></h2></div><span className="listing-count">{mine.length} products</span></div>
      {error && <ErrorPanel message={error} onRetry={reload} />}
      {loading && <ProductGridSkeleton count={3} />}
      {!loading && !error && mine.length === 0 && <EmptyState title="Your storefront starts here." message="Add your first product and it will appear in the live catalog." action={<button className="button button-dark button-small" type="button" onClick={() => { setAdding(true); setBulkAdding(false) }}><Plus size={15} /> Add your first product</button>} />}
      {!loading && !error && mine.length > 0 && (
        <div className="management-table-wrap">
          <table className="management-table">
            <thead><tr><th>Product</th><th>Price</th><th>Actions</th></tr></thead>
            <tbody>{mine.map((product) => (
              <tr key={product._id}>
                <td><div className="table-product">{product.image ? <img src={product.image} alt="" /> : <div className="table-no-image"><ImagePlus size={17} /></div>}<span>{product.title}</span></div></td>
                <td className="table-price">{formatPrice(product.price)}</td>
                <td><div className="table-actions">
                  <button className="icon-button" type="button" aria-label={`Edit ${product.title}`} onClick={() => { setEditing(product); setAdding(false); setBulkAdding(false) }}><Pencil size={16} /></button>
                  <button className="icon-button danger" type="button" aria-label={`Delete ${product.title}`} disabled={busyId === product._id} onClick={() => deleteProduct(product)}>{busyId === product._id ? <LoaderCircle className="spin" size={16} /> : <Trash2 size={16} />}</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function AdminDashboard() {
  const { user } = useAuth()
  const { products, loading, error, reload } = useCatalog()
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const [bulkAdding, setBulkAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const [mutationError, setMutationError] = useState('')
  const [busyId, setBusyId] = useState('')

  if (user.role !== 'admin') return <AccessDenied />

  const saveProduct = async (values) => {
    setMutationError('')
    setNotice('')
    try {
      if (editing) {
        await api.patch(`/product/${editing._id}`, values)
        setNotice('Product updated.')
      } else {
        await api.post('/products', values)
        setNotice('Product added to the catalog.')
      }
      setAdding(false)
      setEditing(null)
      setBulkAdding(false)
      await reload()
    } catch (requestError) {
      setMutationError(apiMessage(requestError, 'We could not save this product.'))
    }
  }

  const importProducts = async (items) => {
    setMutationError('')
    setNotice('')
    try {
      const { data } = await api.post('/bulkproducts', items)
      if (typeof data.count !== 'number') throw new Error('The server returned an unexpected import response.')
      setNotice(`${data.count} ${data.count === 1 ? 'product was' : 'products were'} added to the catalog.`)
      setBulkAdding(false)
      await reload()
    } catch (requestError) {
      setMutationError(requestError.message === 'The server returned an unexpected import response.'
        ? requestError.message
        : apiMessage(requestError, 'We could not import these products.'))
    }
  }

  const deleteProduct = async (product) => {
    if (!window.confirm(`Remove "${product.title}" from the catalog?`)) return
    setBusyId(product._id)
    setMutationError('')
    setNotice('')
    try {
      await api.delete(`/product/${product._id}`)
      setNotice('Product removed from the catalog.')
      await reload()
    } catch (requestError) {
      setMutationError(apiMessage(requestError, 'We could not remove this product.'))
    } finally {
      setBusyId('')
    }
  }

  return (
    <section className="page-wrap dashboard-page">
      <DashboardWelcome user={user} eyebrow="ADMINISTRATION" title="Store operations." />
      <div className="admin-notice"><ShieldCheck size={18} /><span>Admin tools are shown because this account has an admin role. Admin accounts are provisioned by the backend and cannot be self-registered.</span></div>
      <div className="seller-stats">
        <div><span className="stat-icon"><Package size={18} /></span><span className="stat-number">{products.length}</span><span className="stat-caption">Catalog products</span></div>
        <div><span className="stat-icon"><LayoutDashboard size={18} /></span><span className="stat-number">Admin</span><span className="stat-caption">Account role</span></div>
        <div className="seller-stat-cta"><div><strong>Manage the catalog</strong><span>All changes use the store API.</span></div><div className="seller-cta-actions"><button className="button button-accent button-small" type="button" onClick={() => { setAdding(true); setEditing(null); setBulkAdding(false) }}><Plus size={16} /> Add product</button><button className="button button-outline button-small" type="button" onClick={() => { setBulkAdding(true); setAdding(false); setEditing(null) }}><Upload size={15} /> Bulk import</button></div></div>
      </div>
      {notice && <div className="form-success notice"><Check size={16} /> {notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={15} /></button></div>}
      {mutationError && <div className="form-alert notice" role="alert">{mutationError}</div>}
      {(adding || editing) && <ProductForm product={editing} onSave={saveProduct} onCancel={() => { setAdding(false); setEditing(null) }} />}
      {bulkAdding && <BulkProductForm onSave={importProducts} onCancel={() => setBulkAdding(false)} />}
      <div className="section-heading compact-heading"><div><div className="eyebrow">ALL LISTINGS</div><h2>Catalog <span>management.</span></h2></div></div>
      {error && <ErrorPanel message={error} onRetry={reload} />}
      {loading && <ProductGridSkeleton count={3} />}
      {!loading && !error && products.length === 0 && <EmptyState title="Nothing in the catalog yet." message="Products added by sellers will appear here." />}
      {!loading && !error && products.length > 0 && (
        <div className="management-table-wrap">
          <table className="management-table">
            <thead><tr><th>Product</th><th>Price</th><th>Seller ID</th><th>Actions</th></tr></thead>
            <tbody>{products.map((product) => (
              <tr key={product._id}>
                <td><div className="table-product">{product.image ? <img src={product.image} alt="" /> : <div className="table-no-image"><ImagePlus size={17} /></div>}<span>{product.title}</span></div></td>
                <td className="table-price">{formatPrice(product.price)}</td>
                <td className="seller-id">{product.sellerId || '—'}</td>
                <td><div className="table-actions">
                  <button className="icon-button" type="button" aria-label={`Edit ${product.title}`} onClick={() => { setEditing(product); setAdding(false); setBulkAdding(false) }}><Pencil size={16} /></button>
                  <button className="icon-button danger" type="button" aria-label={`Delete ${product.title}`} disabled={busyId === product._id} onClick={() => deleteProduct(product)}>{busyId === product._id ? <LoaderCircle className="spin" size={16} /> : <Trash2 size={16} />}</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function ProductForm({ product, onSave, onCancel }) {
  const [title, setTitle] = useState(product?.title || '')
  const [price, setPrice] = useState(product?.price ?? '')
  const [image, setImage] = useState(product?.image || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const parsedPrice = Number(price)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Enter a valid price of zero or more.')
      return
    }
    if (!title.trim()) {
      setError('Enter a product title.')
      return
    }
    if (!image.trim()) {
      setError('Enter an image URL.')
      return
    }
    setSaving(true)
    await onSave({ title: title.trim(), price: parsedPrice, image: image.trim() })
    setSaving(false)
  }

  return (
    <div className="product-form-panel">
      <div className="form-panel-title"><div><span className="eyebrow">{product ? 'EDIT LISTING' : 'NEW LISTING'}</span><h3>{product ? 'Update your product' : 'Add a product'}</h3></div><button type="button" className="icon-button" aria-label="Close form" onClick={onCancel}><X size={17} /></button></div>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <form className="product-form" onSubmit={submit}>
        <label>Product title<input required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What are you listing?" /></label>
        <label>Price<input required type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0.00" /></label>
        <label className="image-url-field">Image URL<input required type="url" maxLength={2048} value={image} onChange={(event) => setImage(event.target.value)} placeholder="https://example.com/image.jpg" /></label>
        {image && <div className="image-preview"><img src={image} alt="Product preview" onError={(event) => { event.currentTarget.style.visibility = 'hidden' }} /><span>Image preview</span></div>}
        <div className="form-panel-actions"><button className="button button-dark button-small" type="submit" disabled={saving}>{saving ? <><LoaderCircle className="spin" size={15} /> Saving...</> : <>{product ? 'Save changes' : 'Add product'} <ArrowRight size={15} /></>}</button><button className="button button-quiet button-small" type="button" onClick={onCancel} disabled={saving}>Cancel</button></div>
      </form>
      <p className="field-note">The catalog supports a title, price and image URL. Seller ownership is assigned by the backend.</p>
    </div>
  )
}

function BulkProductForm({ onSave, onCancel }) {
  const [json, setJson] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    let items
    try {
      items = JSON.parse(json)
    } catch {
      setError('Enter a valid JSON array of products.')
      return
    }

    const validProducts = Array.isArray(items) && items.length >= 1 && items.length <= 100
      && items.every((item) => item && typeof item === 'object' && !Array.isArray(item)
        && Object.keys(item).length === 3
        && typeof item.title === 'string' && item.title.trim().length > 0 && item.title.length <= 200
        && typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0
        && typeof item.image === 'string' && item.image.trim().length > 0 && item.image.length <= 2048)
    if (!validProducts) {
      setError('Use 1-100 products. Each needs only a title, a non-negative numeric price, and an image URL.')
      return
    }

    setSaving(true)
    await onSave(items)
    setSaving(false)
  }

  return (
    <div className="product-form-panel bulk-form-panel">
      <div className="form-panel-title"><div><span className="eyebrow">BULK IMPORT</span><h3>Add products together</h3></div><button type="button" className="icon-button" aria-label="Close import form" onClick={onCancel}><X size={17} /></button></div>
      <p className="bulk-import-note">Paste a JSON array with 1-100 products. The API accepts a title, numeric price and image URL for each item.</p>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <form className="bulk-import-form" onSubmit={submit}>
        <label htmlFor="bulk-products-json">Products JSON</label>
        <textarea
          id="bulk-products-json"
          required
          rows={7}
          value={json}
          onChange={(event) => setJson(event.target.value)}
          placeholder={'[\n  { "title": "Product title", "price": 24.5, "image": "https://example.com/image.jpg" }\n]'}
        />
        <div className="form-panel-actions">
          <button className="button button-dark button-small" type="submit" disabled={saving}>{saving ? <><LoaderCircle className="spin" size={15} /> Importing...</> : <>Import products <Upload size={15} /></>}</button>
          <button className="button button-quiet button-small" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
        </div>
      </form>
    </div>
  )
}

function AccessDenied() {
  return <section className="page-wrap access-denied"><div className="gate-icon"><ShieldCheck size={21} /></div><h1>This space isn't available to this account.</h1><p>Only seller accounts can manage their listings. Your role is enforced by the store API.</p><Link className="button button-dark button-small" to="/products">Back to the catalog <ArrowRight size={15} /></Link></section>
}

function ErrorPanel({ message, onRetry }) {
  return <div className="error-panel" role="alert"><div><strong>We couldn’t load the store data.</strong><p>{message}</p></div>{onRetry && <button className="button button-outline button-small" type="button" onClick={onRetry}>Try again</button>}</div>
}

function EmptyState({ title, message, action }) {
  return <div className="empty-state"><div className="empty-icon"><Package size={23} /></div><h3>{title}</h3><p>{message}</p>{action}</div>
}

function NotFoundPage() {
  return <section className="page-wrap access-denied"><div className="eyebrow">404 / NOT FOUND</div><h1>Looks like this page wandered off.</h1><p>The page you’re looking for isn’t here.</p><Link className="button button-dark button-small" to="/">Return home <ArrowRight size={15} /></Link></section>
}

function formatPrice(value) {
  const price = Number(value)
  if (!Number.isFinite(price)) return 'Price unavailable'
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price)
}

export default App
