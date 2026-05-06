import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Product } from '../types';
import { ShoppingCart, Search, Tag, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeCondition, setActiveCondition] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
      setLoadError(null);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'products');
      setLoading(false);
      setLoadError('Unable to load products right now. Please refresh and try again.');
    });
    return () => unsub();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesCondition = activeCondition === 'All' || p.condition === activeCondition;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesCondition && matchesSearch;
  });

  const categories = ['All', 'TV', 'Appliances', 'Audio', 'Other'];
  const conditions = ['All', 'New', 'Used'];

  return (
    <div className="min-h-screen bg-neutral-50 pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-display font-black text-neutral-900 mb-2">
            Marketplace
          </h1>
          <p className="text-neutral-500">New and used electronics at the best prices in Al Muaither.</p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col lg:flex-row gap-6 mb-12">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
            <input 
              type="text" 
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium shadow-sm transition-all"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex bg-white p-1 rounded-xl border border-neutral-200 shadow-sm">
              {categories.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeCategory === cat ? 'bg-brand-yellow text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            
            <div className="flex bg-white p-1 rounded-xl border border-neutral-200 shadow-sm">
              {conditions.map(cond => (
                <button 
                  key={cond}
                  onClick={() => setActiveCondition(cond)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeCondition === cond ? 'bg-brand-blue text-white' : 'text-neutral-500 hover:text-neutral-900'}`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-neutral-200 rounded-3xl mb-4" />
                <div className="h-4 bg-neutral-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-neutral-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-red-700">
            {loadError}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredProducts.length > 0 ? (
              <motion.div 
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
              >
                {filteredProducts.map(product => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={product.id}
                    className="bg-white rounded-3xl overflow-hidden border border-neutral-200 shadow-sm hover:shadow-xl transition-all group lg:hover:-translate-y-1"
                  >
                    <div className="aspect-square bg-neutral-100 relative overflow-hidden">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-neutral-300">
                          <Tag size={48} />
                        </div>
                      )}
                      <div className="absolute top-4 left-4 flex flex-col gap-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${product.condition === 'New' ? 'bg-brand-green text-white' : 'bg-brand-yellow text-neutral-900'}`}>
                          {product.condition}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">{product.category}</p>
                      <h3 className="font-display font-bold text-lg text-neutral-900 mb-2 line-clamp-1">{product.name}</h3>
                      <p className="text-neutral-500 text-sm mb-6 line-clamp-2 min-h-[2.5rem]">{product.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-black text-brand-blue">
                          {product.price} <span className="text-sm font-bold">QAR</span>
                        </div>
                        <a 
                          href={`https://wa.me/97450515191?text=Hi, I am interested in ${product.name}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-3 bg-brand-yellow text-neutral-900 rounded-2xl hover:bg-yellow-400 transition-colors shadow-sm active:scale-90"
                        >
                          <ShoppingCart size={20} />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="py-20 text-center">
                <p className="text-neutral-400 text-lg">No products found matching your filters.</p>
                <button 
                  onClick={() => { setActiveCategory('All'); setActiveCondition('All'); setSearchQuery(''); }}
                  className="mt-4 text-brand-blue font-bold hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </AnimatePresence>
        )}

        {/* Trust Info */}
        <div className="mt-20 p-8 bg-neutral-900 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center gap-8 border border-neutral-800">
          <div className="w-16 h-16 bg-brand-yellow text-neutral-900 rounded-full flex items-center justify-center shrink-0">
            <Info size={32} />
          </div>
          <div>
            <h3 className="text-xl font-display font-bold mb-2">Quality Guarantee</h3>
            <p className="text-neutral-400 max-w-2xl">All our used items are thoroughly tested and serviced by our professional technicians at Al Hemairi Trading. You get like-new performance at pre-owned prices.</p>
          </div>
          <div className="md:ml-auto">
            <a 
               href="tel:50515191"
               className="px-8 py-4 bg-brand-blue text-white rounded-2xl font-bold whitespace-nowrap hover:bg-blue-600 transition-colors block text-center"
            >
              Call for Inquiry
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
