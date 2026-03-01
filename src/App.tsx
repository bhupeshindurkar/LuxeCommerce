import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  ShoppingBag, 
  User, 
  Search, 
  Menu, 
  X, 
  ShoppingCart, 
  LayoutDashboard, 
  Plus, 
  Package, 
  ClipboardList, 
  Users, 
  Settings,
  TrendingUp,
  ChevronRight,
  Star,
  ArrowRight,
  Trash2,
  Minus,
  CheckCircle,
  Sparkles,
  ShieldCheck,
  Filter,
  SlidersHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart, useAuth } from './store';
import { Product, Category, Order, User as UserType, Review } from './types';
import { cn, formatPrice } from './lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { generateProductDescription, getShoppingAssistantResponse } from './services/gemini';

// --- Components ---

const Navbar = () => {
  const { items } = useCart();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to={user?.role === 'admin' ? "/admin" : "/home"} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-zinc-900">LuxeCommerce</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-6">
              <Link to="/home" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">Home</Link>
              <Link to="/products" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">Shop</Link>
              <Link to="/contact" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">Contact</Link>
              <Link to="/admin/login" className="flex items-center gap-1.5 text-sm font-bold text-zinc-900 bg-zinc-100 px-3 py-1.5 rounded-lg hover:bg-zinc-200 transition-all">
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search products..." 
                className="pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-full text-sm focus:ring-2 focus:ring-zinc-900 transition-all w-48 lg:w-64"
              />
            </div>
            
            <Link to="/cart" className="relative p-2 text-zinc-600 hover:text-zinc-900 transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-zinc-900 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 p-2 text-zinc-600 hover:text-zinc-900 transition-colors">
                  <User className="w-6 h-6" />
                  <span className="hidden lg:block text-sm font-bold text-zinc-900">{user.name.split(' ')[0]}</span>
                </Link>
                <button 
                  onClick={logout}
                  className="hidden sm:block text-xs font-bold text-zinc-400 uppercase tracking-widest hover:text-zinc-900 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="p-2 text-zinc-600 hover:text-zinc-900 transition-colors">
                <User className="w-6 h-6" />
              </Link>
            )}
            
            <button className="p-2 text-zinc-600 hover:text-zinc-900 transition-colors md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-zinc-100 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              <Link to="/home" className="block text-lg font-medium text-zinc-900" onClick={() => setIsMenuOpen(false)}>Home</Link>
              <Link to="/products" className="block text-lg font-medium text-zinc-900" onClick={() => setIsMenuOpen(false)}>Shop</Link>
              <Link to="/contact" className="block text-lg font-medium text-zinc-900" onClick={() => setIsMenuOpen(false)}>Contact</Link>
              <Link to="/admin/login" className="flex items-center gap-3 text-lg font-bold text-zinc-900 bg-zinc-50 p-4 rounded-xl border border-zinc-100" onClick={() => setIsMenuOpen(false)}>
                <LayoutDashboard className="w-6 h-6" />
                Admin Dashboard
              </Link>
              {user ? (
                <>
                  <Link to="/profile" className="block text-lg font-medium text-zinc-900" onClick={() => setIsMenuOpen(false)}>My Profile</Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); }} className="block text-lg font-medium text-red-600">Logout</button>
                </>
              ) : (
                <Link to="/login" className="block text-lg font-medium text-zinc-900" onClick={() => setIsMenuOpen(false)}>Login</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addItem } = useCart();
  const { user } = useAuth();
  const [showReviews, setShowReviews] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  const fetchReviews = async () => {
    setLoadingReviews(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`);
      const data = await res.json();
      setReviews(data);
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (showReviews) {
      fetchReviews();
    }
  }, [showReviews]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          user_id: user.id,
          rating: newReview.rating,
          comment: newReview.comment
        })
      });
      
      if (res.ok) {
        setNewReview({ rating: 5, comment: '' });
        fetchReviews();
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="group bg-white rounded-2xl border border-zinc-100 overflow-hidden transition-all hover:shadow-xl hover:shadow-zinc-200/50"
    >
      <Link to={`/products/${product.slug}`} className="block aspect-[4/5] overflow-hidden relative">
        <img 
          src={product.image_url || `https://picsum.photos/seed/${product.id}/600/800`} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        {product.sale_price && (
          <div className="absolute top-4 left-4 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
            Sale
          </div>
        )}
      </Link>
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">{product.category_name || 'Collection'}</p>
            <Link to={`/products/${product.slug}`} className="text-base font-semibold text-zinc-900 hover:underline decoration-zinc-900/30 underline-offset-4">{product.name}</Link>
          </div>
          <div className="text-right">
            {product.sale_price ? (
              <>
                <p className="text-sm text-zinc-400 line-through">{formatPrice(product.price)}</p>
                <p className="text-base font-bold text-red-600">{formatPrice(product.sale_price)}</p>
              </>
            ) : (
              <p className="text-base font-bold text-zinc-900">{formatPrice(product.price)}</p>
            )}
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <button 
            onClick={() => addItem(product)}
            className="flex-1 bg-zinc-900 text-white py-3 rounded-xl text-sm font-semibold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
          <button 
            onClick={() => setShowReviews(!showReviews)}
            className={cn(
              "px-4 py-3 rounded-xl border transition-all flex items-center justify-center",
              showReviews ? "bg-zinc-100 border-zinc-200 text-zinc-900" : "bg-white border-zinc-100 text-zinc-400 hover:text-zinc-900 hover:border-zinc-200"
            )}
          >
            <Star className={cn("w-4 h-4", showReviews && "fill-zinc-900")} />
          </button>
        </div>

        <AnimatePresence>
          {showReviews && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-6 mt-6 border-t border-zinc-100 space-y-6">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Reviews ({reviews.length})</h4>
                </div>

                {user ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                          className="focus:outline-none"
                        >
                          <Star className={cn("w-4 h-4", star <= newReview.rating ? "fill-zinc-900 text-zinc-900" : "text-zinc-200")} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      required
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      placeholder="Write a review..."
                      className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-100 rounded-lg focus:ring-1 focus:ring-zinc-900 outline-none transition-all resize-none"
                      rows={2}
                    />
                    <button
                      disabled={submitting}
                      className="w-full bg-zinc-100 text-zinc-900 py-2 rounded-lg text-xs font-bold hover:bg-zinc-200 transition-all disabled:opacity-50"
                    >
                      {submitting ? 'Posting...' : 'Post Review'}
                    </button>
                  </form>
                ) : (
                  <p className="text-[10px] text-zinc-400 bg-zinc-50 p-3 rounded-lg text-center">
                    Please <Link to="/login" className="text-zinc-900 font-bold underline">login</Link> to leave a review.
                  </p>
                )}

                <div className="space-y-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {loadingReviews ? (
                    <div className="space-y-3">
                      {[1, 2].map(i => (
                        <div key={i} className="animate-pulse bg-zinc-50 h-16 rounded-lg" />
                      ))}
                    </div>
                  ) : reviews.length > 0 ? (
                    reviews.map(review => (
                      <div key={review.id} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold text-zinc-900">{review.user_name}</p>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star key={star} className={cn("w-2.5 h-2.5", star <= review.rating ? "fill-zinc-900 text-zinc-900" : "text-zinc-200")} />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed">{review.comment}</p>
                        <p className="text-[10px] text-zinc-300">{new Date(review.created_at).toLocaleDateString()}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-400 text-center py-4 italic">No reviews yet. Be the first!</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setActiveImage(data.image_url);
        setLoading(false);
        
        // Record view if user is logged in
        if (user && data.id) {
          fetch(`/api/products/${data.id}/view`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: user.id })
          });
        }
      });
  }, [slug, user]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-zinc-900 border-t-transparent rounded-full" /></div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center text-zinc-500">Product not found</div>;

  const allImages = product.images && product.images.length > 0 ? product.images : [product.image_url];

  return (
    <div className="max-w-7xl mx-auto px-4 py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        <div className="space-y-6">
          <div className="aspect-[4/5] bg-zinc-100 rounded-[2.5rem] overflow-hidden">
            <img src={activeImage} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          {allImages.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {allImages.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={cn(
                    "aspect-square rounded-2xl overflow-hidden border-2 transition-all",
                    activeImage === img ? "border-zinc-900" : "border-transparent opacity-60 hover:opacity-100"
                  )}
                >
                  <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-[0.2em] mb-4">Luxe Collection</p>
          <h1 className="text-5xl font-bold text-zinc-900 mb-6 tracking-tight">{product.name}</h1>
          <div className="flex items-center gap-4 mb-8">
            {product.sale_price ? (
              <>
                <span className="text-3xl font-bold text-red-600">{formatPrice(product.sale_price)}</span>
                <span className="text-xl text-zinc-400 line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="text-3xl font-bold text-zinc-900">{formatPrice(product.price)}</span>
            )}
          </div>
          <p className="text-zinc-500 text-lg leading-relaxed mb-10">{product.description}</p>
          
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className={cn(
                "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest",
                product.stock > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
              )}>
                {product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}
              </span>
            </div>
            <button 
              onClick={() => addItem(product)}
              disabled={product.stock === 0}
              className="w-full bg-zinc-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              <ShoppingCart className="w-6 h-6" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Pages ---

const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data.filter((p: Product) => p.is_featured).slice(0, 4));
        setLoading(false);
      });

    if (user) {
      fetch(`/api/users/${user.id}/dashboard`)
        .then(res => res.json())
        .then(data => {
          setRecentlyViewed(data.recentlyViewed || []);
        });
    }
  }, [user]);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center overflow-hidden bg-zinc-900">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920" 
            className="w-full h-full object-cover opacity-60"
            alt="Hero Background"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-900 via-zinc-900/40 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-xs font-bold uppercase tracking-widest mb-6">
              New Collection 2026
            </span>
            <h1 className="text-6xl md:text-8xl font-bold text-white leading-[0.9] tracking-tighter mb-8">
              Elevate Your <br /> <span className="text-zinc-400">Everyday Style.</span>
            </h1>
            <p className="text-lg text-zinc-300 mb-10 max-w-lg leading-relaxed">
              Discover our curated selection of premium essentials designed for the modern lifestyle. Quality craftsmanship meets timeless design.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="bg-white text-zinc-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-zinc-100 transition-all flex items-center gap-2 group">
                Shop Collection
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/categories" className="bg-transparent border border-white/30 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all">
                View Categories
              </Link>
              <Link to="/admin/login" className="bg-zinc-800/50 backdrop-blur-md border border-white/10 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-zinc-700 transition-all flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5" />
                Admin Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Featured Essentials</h2>
            <p className="text-zinc-500 mt-2">Handpicked items from our latest drop.</p>
          </div>
          <Link to="/products" className="text-zinc-900 font-bold flex items-center gap-2 group">
            View All
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse bg-zinc-100 rounded-2xl aspect-[4/5]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Pick Up Where You Left Off</h2>
              <p className="text-zinc-500 mt-2">Items you've recently explored.</p>
            </div>
            <Link to="/profile" className="text-zinc-900 font-bold flex items-center gap-2 group">
              View All
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {recentlyViewed.slice(0, 4).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* AI Assistant Promo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-zinc-100 rounded-[2.5rem] p-12 md:p-20 flex flex-col md:flex-row items-center gap-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/50 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="flex-1 relative z-10">
            <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center mb-8">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 leading-tight mb-6 tracking-tight">
              Meet Your Personal <br /> AI Shopping Assistant.
            </h2>
            <p className="text-lg text-zinc-600 mb-10 max-w-md">
              Not sure what to pick? Our AI-powered assistant can help you find the perfect match based on your style and preferences.
            </p>
            <button className="bg-zinc-900 text-white px-8 py-4 rounded-full font-bold hover:bg-zinc-800 transition-all">
              Try AI Assistant
            </button>
          </div>
          <div className="flex-1 relative">
            <div className="bg-white p-6 rounded-3xl shadow-2xl shadow-zinc-200 border border-zinc-100 max-w-sm mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-zinc-900" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-900">Luxe AI</p>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Assistant</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-zinc-50 p-4 rounded-2xl rounded-tl-none">
                  <p className="text-sm text-zinc-600">"I'm looking for a minimalist watch that goes well with formal wear."</p>
                </div>
                <div className="bg-zinc-900 p-4 rounded-2xl rounded-tr-none ml-8">
                  <p className="text-sm text-white">"I recommend our 'Midnight Chronograph'. It features a sleek black dial and premium leather strap, perfect for formal occasions."</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ]).then(([productsData, categoriesData]) => {
      setProducts(productsData);
      setCategories(categoriesData);
      setLoading(false);
    });
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category_name === selectedCategory;
    const price = product.sale_price || product.price;
    const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
    const matchesStock = !onlyInStock || product.stock > 0;
    return matchesCategory && matchesPrice && matchesStock;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return (a.sale_price || a.price) - (b.sale_price || b.price);
    if (sortBy === 'price-high') return (b.sale_price || b.price) - (a.sale_price || a.price);
    return 0; // Default newest (not implemented in data yet but placeholder)
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">All Products</h1>
          <p className="text-zinc-500 mt-2">Browse our entire collection of premium goods.</p>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-zinc-200 rounded-full px-6 py-3 text-sm font-medium focus:ring-2 focus:ring-zinc-900 outline-none cursor-pointer"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="popularity">Popularity</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 space-y-10">
          <div>
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Filter className="w-3 h-3" />
              Categories
            </h3>
            <div className="space-y-3">
              <button 
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  "block text-sm transition-colors",
                  selectedCategory === 'all' ? "text-zinc-900 font-bold" : "text-zinc-500 hover:text-zinc-900"
                )}
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={cn(
                    "block text-sm transition-colors",
                    selectedCategory === cat.name ? "text-zinc-900 font-bold" : "text-zinc-500 hover:text-zinc-900"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <SlidersHorizontal className="w-3 h-3" />
              Price Range
            </h3>
            <div className="space-y-6">
              <input 
                type="range" 
                min="0" 
                max="1000" 
                step="10"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full accent-zinc-900"
              />
              <div className="flex justify-between text-sm font-medium text-zinc-600">
                <span>$0</span>
                <span>Up to ${priceRange[1]}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-6">Availability</h3>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="sr-only"
                />
                <div className={cn(
                  "w-10 h-6 rounded-full transition-colors",
                  onlyInStock ? "bg-zinc-900" : "bg-zinc-200"
                )} />
                <div className={cn(
                  "absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform",
                  onlyInStock ? "translate-x-4" : "translate-x-0"
                )} />
              </div>
              <span className="text-sm text-zinc-600 group-hover:text-zinc-900 transition-colors">In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="animate-pulse bg-zinc-100 rounded-2xl aspect-[4/5]" />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-zinc-50 rounded-[2.5rem] border border-dashed border-zinc-200">
              <p className="text-zinc-500 font-medium">No products match your filters.</p>
              <button 
                onClick={() => {
                  setSelectedCategory('all');
                  setPriceRange([0, 1000]);
                  setOnlyInStock(false);
                }}
                className="mt-4 text-zinc-900 font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CartPage = () => {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const { user } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingOut(true);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const orderData = {
      user_id: user?.id,
      customer_name: formData.get('name'),
      customer_email: formData.get('email'),
      items: items.map(i => ({ id: i.id, quantity: i.quantity, price: i.sale_price || i.price })),
      total_amount: total()
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        clearCart();
        setOrderComplete(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-4xl font-bold text-zinc-900 mb-4">Order Confirmed!</h1>
        <p className="text-zinc-600 mb-10">Thank you for your purchase. We've sent a confirmation email with your order details.</p>
        <Link to="/products" className="inline-block bg-zinc-900 text-white px-8 py-4 rounded-full font-bold hover:bg-zinc-800 transition-all">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-8">
          <ShoppingCart className="w-10 h-10 text-zinc-400" />
        </div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-4">Your cart is empty</h1>
        <p className="text-zinc-600 mb-10">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="inline-block bg-zinc-900 text-white px-8 py-4 rounded-full font-bold hover:bg-zinc-800 transition-all">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-zinc-900 mb-12 tracking-tight">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-8">
          {items.map(item => (
            <div key={item.id} className="flex gap-6 p-6 bg-white border border-zinc-100 rounded-2xl">
              <div className="w-24 h-32 bg-zinc-100 rounded-xl overflow-hidden flex-shrink-0">
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900">{item.name}</h3>
                    <p className="text-sm text-zinc-500">{item.category_name}</p>
                  </div>
                  <p className="text-lg font-bold text-zinc-900">{formatPrice(item.sale_price || item.price)}</p>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center border border-zinc-200 rounded-full p-1">
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1 hover:bg-zinc-100 rounded-full transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1 hover:bg-zinc-100 rounded-full transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 hover:text-red-600 p-2 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-zinc-50 rounded-3xl p-8 sticky top-24">
            <h2 className="text-2xl font-bold text-zinc-900 mb-8">Order Summary</h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatPrice(total())}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span className="text-green-600 font-bold uppercase text-xs tracking-widest">Free</span>
              </div>
              <div className="pt-4 border-t border-zinc-200 flex justify-between text-xl font-bold text-zinc-900">
                <span>Total</span>
                <span>{formatPrice(total())}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Full Name</label>
                <input 
                  required 
                  name="name"
                  type="text" 
                  placeholder="John Doe" 
                  className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Email Address</label>
                <input 
                  required 
                  name="email"
                  type="email" 
                  placeholder="john@example.com" 
                  className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                />
              </div>
              <button 
                disabled={isCheckingOut}
                className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 mt-4"
              >
                {isCheckingOut ? 'Processing...' : 'Complete Purchase'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

const LoginPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await res.json();
      if (res.ok) {
        if (isRegister) {
          setMessage({ type: 'success', text: 'Account created! You can now login.' });
          setIsRegister(false);
        } else {
          setMessage({ type: 'success', text: 'Logged in successfully!' });
          setUser(result);
          // Redirect based on role
          setTimeout(() => {
            if (result.role === 'admin') {
              navigate('/admin');
            } else {
              navigate('/profile');
            }
          }, 1000);
        }
      } else {
        setMessage({ type: 'error', text: result.error || 'Something went wrong' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to connect to server' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-xl shadow-zinc-200/50">
        <h1 className="text-3xl font-bold text-zinc-900 mb-2 tracking-tight">
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="text-zinc-500 mb-8 text-sm">
          {isRegister ? 'Join LuxeCommerce for a better experience.' : 'Login to manage your orders and profile.'}
        </p>

        {message && (
          <div className={cn(
            "p-4 rounded-2xl mb-6 text-sm font-medium",
            message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          )}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Full Name</label>
              <input 
                required 
                name="name"
                type="text" 
                placeholder="John Doe" 
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Email Address</label>
            <input 
              required 
              name="email"
              type="email" 
              placeholder="john@example.com" 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest">Password</label>
              {!isRegister && (
                <Link to="/forgot-password" title="Forgot Password" className="text-xs font-bold text-zinc-900 hover:underline">
                  Forgot?
                </Link>
              )}
            </div>
            <input 
              required 
              name="password"
              type="password" 
              placeholder="••••••••" 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
            />
          </div>
          <button 
            disabled={loading}
            className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? 'Processing...' : (isRegister ? 'Create Account' : 'Login')}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-zinc-100 text-center space-y-4">
          <p className="text-sm text-zinc-500">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-zinc-900 font-bold hover:underline"
            >
              {isRegister ? 'Login' : 'Register'}
            </button>
          </p>
          {!isRegister && (
            <Link to="/admin/login" className="block text-xs font-bold text-zinc-300 hover:text-zinc-900 transition-colors">
              Admin Portal Access
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminLoginPage = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await res.json();
      if (res.ok) {
        if (result.role !== 'admin') {
          setMessage({ type: 'error', text: 'Access denied. This portal is for administrators only.' });
          setLoading(false);
          return;
        }

        setMessage({ type: 'success', text: 'Admin authenticated successfully!' });
        setUser(result);
        setTimeout(() => {
          navigate('/admin');
        }, 1000);
      } else {
        setMessage({ type: 'error', text: result.error || 'Invalid credentials' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to connect to server' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <ShieldCheck className="w-10 h-10 text-zinc-900" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Admin Portal</h1>
          <p className="text-zinc-400">Secure access for LuxeCommerce administrators.</p>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl">
          {message && (
            <div className={cn(
              "p-4 rounded-2xl mb-6 text-sm font-medium",
              message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            )}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Admin Email</label>
              <input 
                required 
                name="email"
                type="email" 
                placeholder="bhupeshindurkar6@gmail.com" 
                className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Password</label>
              <input 
                required 
                name="password"
                type="password" 
                placeholder="••••••••" 
                className="w-full px-4 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
              />
            </div>
            <button 
              disabled={loading}
              className="w-full bg-zinc-900 text-white py-5 rounded-2xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 shadow-xl shadow-zinc-200"
            >
              {loading ? 'Authenticating...' : 'Access Dashboard'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link to="/login" className="text-sm font-bold text-zinc-400 hover:text-zinc-900 transition-colors">
              Return to Customer Store
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const ForgotPasswordPage = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [debugToken, setDebugToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get('email');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      const result = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: result.message });
        if (result.debug_token) {
          setDebugToken(result.debug_token);
        }
      } else {
        setMessage({ type: 'error', text: result.error || 'Something went wrong' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to connect to server' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-xl shadow-zinc-200/50">
        <h1 className="text-3xl font-bold text-zinc-900 mb-2 tracking-tight">Forgot Password</h1>
        <p className="text-zinc-500 mb-8 text-sm">
          Enter your email address and we'll send you a link to reset your password.
        </p>

        {message && (
          <div className={cn(
            "p-4 rounded-2xl mb-6 text-sm font-medium",
            message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          )}>
            {message.text}
          </div>
        )}

        {debugToken && (
          <div className="p-4 bg-zinc-900 text-white rounded-2xl mb-6 text-xs font-mono">
            <p className="font-bold mb-2 uppercase tracking-widest text-[10px] text-zinc-400">Demo Mode: Reset Link</p>
            <Link to={`/reset-password?token=${debugToken}`} className="underline break-all">
              {window.location.origin}/reset-password?token={debugToken}
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Email Address</label>
            <input 
              required 
              name="email"
              type="email" 
              placeholder="john@example.com" 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
            />
          </div>
          <button 
            disabled={loading}
            className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-zinc-100 text-center">
          <Link to="/login" className="text-sm text-zinc-900 font-bold hover:underline flex items-center justify-center gap-2">
            <ArrowRight className="w-4 h-4 rotate-180" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

const ResetPasswordPage = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const newPassword = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      });
      
      const result = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'Password updated successfully! You can now login.' });
      } else {
        setMessage({ type: 'error', text: result.error || 'Something went wrong' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to connect to server' });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-zinc-900 mb-4">Invalid Link</h1>
        <p className="text-zinc-600 mb-8">This password reset link is invalid or has expired.</p>
        <Link to="/forgot-password" title="Forgot Password" className="bg-zinc-900 text-white px-8 py-4 rounded-full font-bold hover:bg-zinc-800 transition-all">
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-xl shadow-zinc-200/50">
        <h1 className="text-3xl font-bold text-zinc-900 mb-2 tracking-tight">Reset Password</h1>
        <p className="text-zinc-500 mb-8 text-sm">
          Enter your new password below to regain access to your account.
        </p>

        {message && (
          <div className={cn(
            "p-4 rounded-2xl mb-6 text-sm font-medium",
            message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          )}>
            {message.text}
            {message.type === 'success' && (
              <div className="mt-4">
                <Link to="/login" className="underline font-bold">Go to Login</Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">New Password</label>
            <input 
              required 
              name="password"
              type="password" 
              placeholder="••••••••" 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Confirm Password</label>
            <input 
              required 
              name="confirmPassword"
              type="password" 
              placeholder="••••••••" 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
            />
          </div>
          <button 
            disabled={loading}
            className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 mt-4"
          >
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

const ContactPage = () => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-4xl font-bold text-zinc-900 mb-4">Message Sent!</h1>
        <p className="text-zinc-600 mb-10">Thank you for reaching out. We'll get back to you as soon as possible.</p>
        <Link to="/" className="inline-block bg-zinc-900 text-white px-8 py-4 rounded-full font-bold hover:bg-zinc-800 transition-all">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        <div>
          <h1 className="text-5xl font-bold text-zinc-900 mb-6 tracking-tight">Get in Touch</h1>
          <p className="text-lg text-zinc-600 mb-10 leading-relaxed">
            Have a question about our products or your order? We're here to help. Fill out the form and our team will respond within 24 hours.
          </p>
          
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Settings className="w-6 h-6 text-zinc-900" />
              </div>
              <div>
                <h4 className="font-bold text-zinc-900">Support</h4>
                <p className="text-zinc-500">support@luxecommerce.com</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Package className="w-6 h-6 text-zinc-900" />
              </div>
              <div>
                <h4 className="font-bold text-zinc-900">Orders</h4>
                <p className="text-zinc-500">orders@luxecommerce.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-xl shadow-zinc-200/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Full Name</label>
              <input 
                required 
                type="text" 
                placeholder="John Doe" 
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Email Address</label>
              <input 
                required 
                type="email" 
                placeholder="john@example.com" 
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Message</label>
              <textarea 
                required 
                rows={4}
                placeholder="How can we help you?" 
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all resize-none"
              />
            </div>
            <button 
              disabled={loading}
              className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '' });

  const fetchCategories = () => {
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (editingCategory) {
      setFormData({ name: editingCategory.name, slug: editingCategory.slug });
    } else {
      setFormData({ name: '', slug: '' });
    }
  }, [editingCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories';
    const method = editingCategory ? 'PUT' : 'POST';
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        slug: formData.slug || formData.name.toLowerCase().replace(/ /g, '-')
      })
    });
    if (res.ok) {
      setIsModalOpen(false);
      setEditingCategory(null);
      fetchCategories();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure? This may affect products in this category.')) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) fetchCategories();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Categories</h2>
        <button 
          onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}
          className="bg-zinc-900 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Category
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl"
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-zinc-900">{editingCategory ? 'Edit Category' : 'New Category'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Category Name</label>
                <input 
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Slug (Optional)</label>
                <input 
                  value={formData.slug}
                  onChange={e => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="electronics"
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                />
              </div>
              <button className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all">
                {editingCategory ? 'Update Category' : 'Create Category'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-100">
              <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Name</th>
              <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Slug</th>
              <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {categories.map(category => (
              <tr key={category.id} className="hover:bg-zinc-50 transition-colors">
                <td className="px-8 py-4 font-bold text-zinc-900">{category.name}</td>
                <td className="px-8 py-4 text-sm text-zinc-500">{category.slug}</td>
                <td className="px-8 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => { setEditingCategory(category); setIsModalOpen(true); }}
                      className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all"
                    >
                      <Settings className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(category.id)}
                      className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminSettings = () => {
  const [settings, setSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        setSettings(data);
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Settings saved successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to save settings' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Connection error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-zinc-500">Loading settings...</div>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
            <h3 className="text-xl font-bold text-zinc-900 mb-6">General Store Settings</h3>
            {message && (
              <div className={cn(
                "p-4 rounded-2xl mb-6 text-sm font-medium",
                message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
              )}>
                {message.text}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Store Name</label>
                  <input 
                    value={settings.store_name || ''}
                    onChange={e => setSettings({ ...settings, store_name: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Support Email</label>
                  <input 
                    type="email"
                    value={settings.store_email || ''}
                    onChange={e => setSettings({ ...settings, store_email: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Currency Code</label>
                  <input 
                    value={settings.currency || ''}
                    onChange={e => setSettings({ ...settings, currency: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Tax Rate (0.1 = 10%)</label>
                  <input 
                    type="number"
                    step="0.01"
                    value={settings.tax_rate || ''}
                    onChange={e => setSettings({ ...settings, tax_rate: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Shipping Fee ($)</label>
                  <input 
                    type="number"
                    step="0.01"
                    value={settings.shipping_fee || ''}
                    onChange={e => setSettings({ ...settings, shipping_fee: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Store Logo URL</label>
                  <input 
                    value={settings.store_logo || ''}
                    onChange={e => setSettings({ ...settings, store_logo: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                  />
                </div>
              </div>
              <button 
                disabled={saving}
                className="bg-zinc-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>

          <SecuritySettings />
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900 text-white p-8 rounded-3xl shadow-xl">
            <h4 className="text-lg font-bold mb-4">Store Status</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-white/10">
                <span className="text-zinc-400 text-sm">Maintenance Mode</span>
                <div className="w-12 h-6 bg-zinc-700 rounded-full relative cursor-pointer">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
                </div>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-white/10">
                <span className="text-zinc-400 text-sm">Accepting Orders</span>
                <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SecuritySettings = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.target as HTMLFormElement);
    const currentPassword = formData.get('currentPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, currentPassword, newPassword })
      });

      const result = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: 'Password updated successfully!' });
        (e.target as HTMLFormElement).reset();
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to update password' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Connection error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
      <h3 className="text-xl font-bold text-zinc-900 mb-6">Security Settings</h3>
      
      {message && (
        <div className={cn(
          "p-4 rounded-2xl mb-6 text-sm font-medium",
          message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
        )}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Current Password</label>
          <input 
            required 
            name="currentPassword"
            type="password" 
            placeholder="••••••••" 
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">New Password</label>
          <input 
            required 
            name="newPassword"
            type="password" 
            placeholder="••••••••" 
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Confirm New Password</label>
          <input 
            required 
            name="confirmPassword"
            type="password" 
            placeholder="••••••••" 
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
          />
        </div>
        <button 
          disabled={loading}
          className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState<{ orders: any[], recentlyViewed: any[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetch(`/api/users/${user.id}/dashboard`)
      .then(res => res.json())
      .then(data => {
        setDashboardData(data);
        setLoading(false);
      });
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-20">
      <div className="bg-white rounded-[2.5rem] border border-zinc-100 shadow-xl shadow-zinc-200/50 overflow-hidden">
        <div className="bg-zinc-900 p-12 text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-md border border-white/20">
                <User className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
                <p className="text-zinc-400">{user.email}</p>
                <div className="flex gap-2 mt-2">
                  <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/10">
                    {user.role} Account
                  </span>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
                    Active Session
                  </span>
                </div>
              </div>
            </div>
            <button 
              onClick={logout}
              className="bg-white text-zinc-900 px-8 py-3 rounded-full font-bold hover:bg-zinc-100 transition-all"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="p-12">
          <div className="flex gap-8 mb-12 border-b border-zinc-100">
            <button 
              onClick={() => setActiveTab('overview')}
              className={cn(
                "pb-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2",
                activeTab === 'overview' ? "border-zinc-900 text-zinc-900" : "border-transparent text-zinc-400 hover:text-zinc-600"
              )}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={cn(
                "pb-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2",
                activeTab === 'orders' ? "border-zinc-900 text-zinc-900" : "border-transparent text-zinc-400 hover:text-zinc-600"
              )}
            >
              Order History
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              className={cn(
                "pb-4 text-sm font-bold uppercase tracking-widest transition-all border-b-2",
                activeTab === 'security' ? "border-zinc-900 text-zinc-900" : "border-transparent text-zinc-400 hover:text-zinc-600"
              )}
            >
              Security
            </button>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="animate-spin w-8 h-8 border-4 border-zinc-900 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-2 space-y-12">
                    <section>
                      <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                          <ClipboardList className="w-5 h-5" />
                          Recent Orders
                        </h2>
                        <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase tracking-widest">View All</button>
                      </div>
                      {dashboardData?.orders.length === 0 ? (
                        <div className="bg-zinc-50 rounded-3xl p-12 text-center">
                          <Package className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
                          <p className="text-zinc-500 font-medium">No orders found yet.</p>
                          <Link to="/products" className="inline-block mt-4 text-zinc-900 font-bold hover:underline">Start Shopping</Link>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {dashboardData?.orders.slice(0, 3).map(order => (
                            <div key={order.id} className="p-6 bg-zinc-50 rounded-2xl flex justify-between items-center">
                              <div>
                                <p className="font-bold text-zinc-900">Order #ORD-{order.id}</p>
                                <p className="text-xs text-zinc-500">{new Date(order.created_at).toLocaleDateString()}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-zinc-900">{formatPrice(order.total_amount)}</p>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">{order.status}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    <section>
                      <h2 className="text-xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
                        <Star className="w-5 h-5" />
                        Recently Viewed
                      </h2>
                      {dashboardData?.recentlyViewed.length === 0 ? (
                        <div className="bg-zinc-50 rounded-3xl p-12 text-center">
                          <p className="text-zinc-500 font-medium">You haven't viewed any products yet.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                          {dashboardData?.recentlyViewed.map(product => (
                            <Link key={product.id} to={`/products/${product.slug}`} className="group">
                              <div className="aspect-[4/5] bg-zinc-100 rounded-xl overflow-hidden mb-3">
                                <img src={product.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                              </div>
                              <p className="text-xs font-bold text-zinc-900 truncate">{product.name}</p>
                              <p className="text-[10px] text-zinc-500">{formatPrice(product.price)}</p>
                            </Link>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  <div className="space-y-8">
                    <section className="bg-zinc-50 p-8 rounded-3xl">
                      <h3 className="font-bold text-zinc-900 mb-4">Quick Actions</h3>
                      <div className="space-y-3">
                        <button onClick={() => setActiveTab('security')} className="w-full p-4 bg-white rounded-xl text-left hover:shadow-md transition-all flex items-center justify-between group">
                          <span className="text-sm font-bold text-zinc-600 group-hover:text-zinc-900">Security Settings</span>
                          <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-900" />
                        </button>
                        <Link to="/cart" className="w-full p-4 bg-white rounded-xl text-left hover:shadow-md transition-all flex items-center justify-between group">
                          <span className="text-sm font-bold text-zinc-600 group-hover:text-zinc-900">View Cart</span>
                          <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-900" />
                        </Link>
                      </div>
                    </section>
                    
                    {user.role === 'admin' && (
                      <section className="bg-zinc-900 text-white p-8 rounded-3xl">
                        <h3 className="font-bold mb-4">Admin Access</h3>
                        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">You have administrative privileges. Access the store management dashboard.</p>
                        <Link to="/admin" className="block w-full bg-white text-zinc-900 text-center py-3 rounded-xl font-bold hover:bg-zinc-100 transition-all">Admin Dashboard</Link>
                      </section>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-zinc-900">Full Order History</h2>
                  {dashboardData?.orders.length === 0 ? (
                    <div className="py-20 text-center">
                      <p className="text-zinc-500">No orders found.</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {dashboardData?.orders.map(order => (
                        <div key={order.id} className="border border-zinc-100 rounded-3xl overflow-hidden">
                          <div className="bg-zinc-50 p-6 flex flex-wrap justify-between items-center gap-4">
                            <div className="flex gap-8">
                              <div>
                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Order Date</p>
                                <p className="text-sm font-bold text-zinc-900">{new Date(order.created_at).toLocaleDateString()}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Amount</p>
                                <p className="text-sm font-bold text-zinc-900">{formatPrice(order.total_amount)}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Status</p>
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[10px] font-bold uppercase tracking-widest">{order.status}</span>
                              </div>
                            </div>
                            <p className="text-xs font-mono font-bold text-zinc-400">#ORD-{order.id}</p>
                          </div>
                          <div className="p-6 space-y-4">
                            {order.items.map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-zinc-100 rounded-lg flex items-center justify-center">
                                    <Package className="w-5 h-5 text-zinc-400" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-zinc-900">{item.name}</p>
                                    <p className="text-xs text-zinc-500">Quantity: {item.quantity}</p>
                                  </div>
                                </div>
                                <p className="text-sm font-bold text-zinc-900">{formatPrice(item.price * item.quantity)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'security' && (
                <div className="max-w-md">
                  <h2 className="text-2xl font-bold text-zinc-900 mb-8">Security Settings</h2>
                  <SecuritySettings />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Admin Dashboard ---

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!user || user.role !== 'admin') {
    useEffect(() => {
      navigate('/admin/login');
    }, []);
    return null;
  }

  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetch('/api/stats').then(res => res.json()).then(setStats);
    fetch('/api/orders').then(res => res.json()).then(setOrders);
    fetch('/api/products').then(res => res.json()).then(setProducts);
  }, []);

  const Sidebar = () => (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <div className={cn(
        "w-64 bg-zinc-900 text-white h-screen fixed left-0 top-0 p-6 flex flex-col z-50 transition-transform lg:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-zinc-900" />
            </div>
            <span className="text-xl font-bold tracking-tight">Admin</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 text-zinc-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
        <nav className="space-y-2 flex-1">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
            { id: 'products', icon: Package, label: 'Products' },
            { id: 'categories', icon: Filter, label: 'Categories' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'customers', icon: Users, label: 'Customers' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeTab === item.id ? "bg-white text-zinc-900" : "text-zinc-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white transition-all mt-auto">
          <ArrowRight className="w-5 h-5 rotate-180" />
          Back to Store
        </Link>
      </div>
    </>
  );

  const Overview = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Sales', value: formatPrice(stats?.totalSales || 0), icon: TrendingUp, color: 'bg-emerald-500' },
          { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ClipboardList, color: 'bg-blue-500' },
          { label: 'Total Products', value: stats?.totalProducts || 0, icon: Package, color: 'bg-orange-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className={cn("p-3 rounded-2xl text-white", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-3xl font-bold text-zinc-900">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
          <h3 className="text-xl font-bold text-zinc-900 mb-8">Sales Overview</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.salesByDay || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#a1a1aa' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#a1a1aa' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="amount" stroke="#18181b" strokeWidth={3} dot={{ r: 4, fill: '#18181b' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
          <h3 className="text-xl font-bold text-zinc-900 mb-8">Top Selling Products</h3>
          <div className="space-y-6">
            {products.slice(0, 4).map((product, i) => (
              <div key={product.id} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-zinc-100 rounded-xl overflow-hidden flex-shrink-0">
                  <img src={product.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-zinc-900 truncate">{product.name}</p>
                  <p className="text-xs text-zinc-500">{product.category_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-zinc-900">{formatPrice(product.price)}</p>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{product.stock} in stock</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm lg:col-span-2">
          <h3 className="text-xl font-bold text-zinc-900 mb-8">Recent Orders</h3>
          <div className="space-y-4">
            {orders.slice(0, 5).map(order => (
              <div key={order.id} className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl">
                <div>
                  <p className="text-sm font-bold text-zinc-900">{order.customer_name}</p>
                  <p className="text-xs text-zinc-500">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-zinc-900">{formatPrice(order.total_amount)}</p>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const ProductManagement = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [generating, setGenerating] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterLowStock, setFilterLowStock] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState<{
      name: string;
      slug: string;
      price: string;
      category_id: string;
      description: string;
      image_url: string;
      images: string[];
      stock: string;
      is_featured: boolean;
    }>({
      name: '',
      slug: '',
      price: '',
      category_id: '1',
      description: '',
      image_url: '',
      images: [],
      stock: '10',
      is_featured: false
    });

    useEffect(() => {
      fetch('/api/categories').then(res => res.json()).then(setCategories);
    }, []);

    useEffect(() => {
      if (editingProduct) {
        setFormData({
          name: editingProduct.name,
          slug: editingProduct.slug,
          price: editingProduct.price.toString(),
          category_id: editingProduct.category_id.toString(),
          description: editingProduct.description,
          image_url: editingProduct.image_url,
          images: editingProduct.images || [],
          stock: editingProduct.stock.toString(),
          is_featured: editingProduct.is_featured === 1
        });
      } else {
        setFormData({
          name: '',
          slug: '',
          price: '',
          category_id: '1',
          description: '',
          image_url: '',
          images: [],
          stock: '10',
          is_featured: false
        });
      }
    }, [editingProduct]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;

      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          setFormData(prev => ({
            ...prev,
            images: [...prev.images, base64String],
            // Set first image as primary if none exists
            image_url: prev.image_url || base64String
          }));
        };
        reader.readAsDataURL(file);
      });
    };

    const removeImage = (index: number) => {
      setFormData(prev => {
        const newImages = prev.images.filter((_, i) => i !== index);
        return {
          ...prev,
          images: newImages,
          image_url: prev.image_url === prev.images[index] ? (newImages[0] || '') : prev.image_url
        };
      });
    };

    const handleGenerateDescription = async () => {
      if (!formData.name) return;
      setGenerating(true);
      const desc = await generateProductDescription(formData.name, categories.find(c => c.id.toString() === formData.category_id)?.name || 'General');
      setFormData(prev => ({ ...prev, description: desc || '' }));
      setGenerating(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          slug: formData.name.toLowerCase().replace(/ /g, '-'),
          price: parseFloat(formData.price),
          stock: parseInt(formData.stock),
          category_id: parseInt(formData.category_id)
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        setEditingProduct(null);
        fetch('/api/products').then(res => res.json()).then(setProducts);
      }
    };

    const handleDelete = async (id: number) => {
      if (!confirm('Are you sure you want to delete this product?')) return;
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetch('/api/products').then(res => res.json()).then(setProducts);
      }
    };

    const lowStockProducts = products.filter(p => p.stock <= 5);

    const filteredProducts = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || p.category_id.toString() === filterCategory;
      const matchesLowStock = !filterLowStock || p.stock <= 5;
      return matchesSearch && matchesCategory && matchesLowStock;
    });

    return (
      <div className="space-y-8">
        {lowStockProducts.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <Package className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-orange-900">Low Stock Alert</p>
                <p className="text-xs text-orange-700">{lowStockProducts.length} products are running low on stock (5 or less).</p>
              </div>
            </div>
            <button 
              onClick={() => setFilterLowStock(!filterLowStock)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                filterLowStock ? "bg-orange-600 text-white" : "bg-white text-orange-600 border border-orange-200 hover:bg-orange-50"
              )}
            >
              {filterLowStock ? 'Showing Low Stock' : 'View Low Stock Items'}
            </button>
          </motion.div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-3xl font-bold text-zinc-900 tracking-tight">Products</h2>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none text-sm"
              />
            </div>
            <select 
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="px-4 py-2 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button 
              onClick={() => {
                setEditingProduct(null);
                setIsModalOpen(true);
              }}
              className="bg-zinc-900 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-[2.5rem] p-10 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold text-zinc-900">{editingProduct ? 'Edit Product' : 'New Product'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Product Name</label>
                    <input 
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Category</label>
                    <select 
                      value={formData.category_id}
                      onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Price ($)</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={e => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Stock</label>
                    <input 
                      required
                      type="number"
                      value={formData.stock}
                      onChange={e => setFormData({ ...formData, stock: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox"
                      id="is_featured"
                      checked={formData.is_featured}
                      onChange={e => setFormData({ ...formData, is_featured: e.target.checked })}
                      className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                    />
                    <label htmlFor="is_featured" className="text-sm font-medium text-zinc-700">Featured Product</label>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest">Description</label>
                    <button 
                      type="button"
                      onClick={handleGenerateDescription}
                      disabled={generating || !formData.name}
                      className="text-xs font-bold text-zinc-900 flex items-center gap-1 hover:underline disabled:opacity-50"
                    >
                      <Sparkles className="w-3 h-3" />
                      {generating ? 'Generating...' : 'AI Generate'}
                    </button>
                  </div>
                  <textarea 
                    rows={4}
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Product Images</label>
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-zinc-200 group">
                        <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button 
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {formData.image_url === img && (
                          <div className="absolute bottom-0 left-0 right-0 bg-zinc-900/80 text-white text-[8px] font-bold uppercase py-1 text-center">
                            Primary
                          </div>
                        )}
                        {formData.image_url !== img && (
                          <button 
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, image_url: img }))}
                            className="absolute inset-0 bg-black/40 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                          >
                            Set Primary
                          </button>
                        )}
                      </div>
                    ))}
                    <label className="aspect-square rounded-xl border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-50 transition-colors">
                      <Plus className="w-6 h-6 text-zinc-400 mb-1" />
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Upload</span>
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                  <input 
                    value={formData.image_url}
                    onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="Or paste primary image URL..."
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all text-sm"
                  />
                </div>
                <button className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold hover:bg-zinc-800 transition-all">
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100">
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Product</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Category</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Price</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Stock</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredProducts.map(product => (
                  <tr key={product.id} className={cn(
                    "hover:bg-zinc-50 transition-colors",
                    product.stock <= 5 && "bg-red-50/30"
                  )}>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-zinc-100 rounded-xl overflow-hidden flex-shrink-0">
                          <img src={product.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div>
                          <span className="font-bold text-zinc-900 block">{product.name}</span>
                          <span className="text-[10px] text-zinc-400 font-mono uppercase">ID: {product.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <span className="px-3 py-1 bg-zinc-100 text-zinc-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        {product.category_name}
                      </span>
                    </td>
                    <td className="px-8 py-4 font-bold text-zinc-900">{formatPrice(product.price)}</td>
                    <td className="px-8 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest w-fit",
                          product.stock > 10 ? "bg-emerald-100 text-emerald-700" : 
                          product.stock > 0 ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                        )}>
                          {product.stock} in stock
                        </span>
                        {product.is_featured === 1 && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 uppercase tracking-widest">
                            <Star className="w-3 h-3 fill-current" /> Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            setEditingProduct(null);
                            setFormData({
                              ...formData,
                              name: `${product.name} (Copy)`,
                              slug: `${product.slug}-copy`,
                              price: product.price.toString(),
                              category_id: product.category_id.toString(),
                              description: product.description,
                              image_url: product.image_url,
                              stock: product.stock.toString(),
                              is_featured: product.is_featured === 1
                            });
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Duplicate Product"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => {
                            setEditingProduct(product);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all"
                          title="Edit Product"
                        >
                          <Settings className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete Product"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredProducts.length === 0 && (
            <div className="p-20 text-center">
              <Package className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
              <p className="text-zinc-500 font-medium">No products found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <Sidebar />
      <main className="lg:ml-64 p-4 md:p-8 lg:p-12">
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 bg-white rounded-xl border border-zinc-200 text-zinc-600"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-zinc-900 tracking-tight">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </h1>
              <p className="text-zinc-500 mt-1 text-sm md:text-base">Manage your store operations and insights.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-full border border-zinc-200 flex items-center justify-center">
              <User className="w-5 h-5 text-zinc-900" />
            </div>
          </div>
        </header>

        {activeTab === 'overview' && <Overview />}
        {activeTab === 'products' && <ProductManagement />}
        {activeTab === 'categories' && <CategoryManagement />}
        {activeTab === 'settings' && <AdminSettings />}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100">
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Order ID</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Customer</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Date</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Amount</th>
                  <th className="px-8 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-8 py-4 font-mono text-xs font-bold text-zinc-400">#ORD-{order.id}</td>
                    <td className="px-8 py-4">
                      <p className="font-bold text-zinc-900">{order.customer_name}</p>
                      <p className="text-xs text-zinc-500">{order.customer_email}</p>
                    </td>
                    <td className="px-8 py-4 text-sm text-zinc-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-8 py-4 font-bold text-zinc-900">{formatPrice(order.total_amount)}</td>
                    <td className="px-8 py-4">
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

// --- Main App ---

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white font-sans text-zinc-900">
        <Routes>
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          
          {/* Store Routes */}
          <Route path="/*" element={
            <>
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<LoginPage />} />
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/profile" element={<UserDashboard />} />
                </Routes>
              </main>
              <footer className="bg-zinc-900 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                    <div className="col-span-1 md:col-span-2">
                      <Link to="/" className="flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                          <ShoppingBag className="w-5 h-5 text-zinc-900" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">LuxeCommerce</span>
                      </Link>
                      <p className="text-zinc-400 max-w-sm leading-relaxed">
                        Redefining the modern shopping experience with curated premium goods and AI-powered personalization.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-zinc-500">Shop</h4>
                      <ul className="space-y-4 text-zinc-400">
                        <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
                        <li><Link to="/categories" className="hover:text-white transition-colors">Categories</Link></li>
                        <li><Link to="/featured" className="hover:text-white transition-colors">Featured</Link></li>
                        <li><Link to="/new" className="hover:text-white transition-colors">New Arrivals</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold mb-6 uppercase text-xs tracking-widest text-zinc-500">Company</h4>
                      <ul className="space-y-4 text-zinc-400">
                        <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                        <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                        <li><Link to="/admin/login" className="hover:text-white transition-colors font-bold text-zinc-300">Admin Dashboard</Link></li>
                        <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                        <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                      </ul>
                    </div>
                  </div>
                  <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-zinc-500 text-sm">© 2026 LuxeCommerce. Built by Professional Bhupesh Indurkar Full Stack Developer.</p>
                    <div className="flex gap-6">
                      <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer">
                        <User className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </footer>
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}
