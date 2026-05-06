import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, auth, storage, OperationType, handleFirestoreError } from '../lib/firebase';
import { Product, ServiceRequest } from '../types';
import { Plus, Trash2, X, Settings, Package, ClipboardList, LogIn, LogOut, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';

const DEMO_PRODUCTS: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Samsung 55" QLED 4K Smart TV',
    description: 'Vibrant 4K QLED panel with built-in smart apps and low-latency gaming mode.',
    price: 2199,
    category: 'TV',
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&q=80&w=1200',
    stock: 4,
  },
  {
    name: 'LG 65" OLED C-Series',
    description: 'Premium OLED display with deep contrast, Dolby Vision and excellent motion clarity.',
    price: 4299,
    category: 'TV',
    condition: 'Used',
    imageUrl: 'https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&q=80&w=1200',
    stock: 1,
  },
  {
    name: 'Panasonic 12kg Inverter Washing Machine',
    description: 'Large capacity washer with energy-efficient inverter motor and multiple wash programs.',
    price: 1699,
    category: 'Appliances',
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&q=80&w=1200',
    stock: 3,
  },
  {
    name: 'Hitachi Double Door Refrigerator 530L',
    description: 'Spacious frost-free fridge with humidity control and efficient compressor.',
    price: 2499,
    category: 'Appliances',
    condition: 'Used',
    imageUrl: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&q=80&w=1200',
    stock: 2,
  },
  {
    name: 'Pioneer Touchscreen Car Stereo',
    description: 'Bluetooth-enabled stereo system with USB playback and reverse camera support.',
    price: 799,
    category: 'Audio',
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=1200',
    stock: 6,
  },
  {
    name: 'Sony Home Theater 5.1 System',
    description: 'Immersive surround sound speaker package for movies, TV and music.',
    price: 1199,
    category: 'Audio',
    condition: 'Used',
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=1200',
    stock: 2,
  },
  {
    name: 'Dyson V11 Cordless Vacuum',
    description: 'Powerful cordless vacuum with HEPA filtration and long battery life.',
    price: 1399,
    category: 'Other',
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&q=80&w=1200',
    stock: 4,
  },
  {
    name: 'Apple TV 4K (2nd Gen)',
    description: 'Fast streaming box with 4K HDR output and voice remote.',
    price: 599,
    category: 'Other',
    condition: 'Used',
    imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&q=80&w=1200',
    stock: 3,
  },
];

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'requests'>('products');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    category: 'TV',
    condition: 'Used',
    imageUrl: '',
    stock: 1
  });
  const [productImageFile, setProductImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Partial<Product>>({});
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreviewUrl, setEditImagePreviewUrl] = useState<string | null>(null);
  const [isUpdatingProduct, setIsUpdatingProduct] = useState(false);
  const [isSeedingProducts, setIsSeedingProducts] = useState(false);

  const validateProductPayload = (product: Partial<Product>, uploadedImageUrl: string) => {
    const name = (product.name || '').trim();
    const description = (product.description || '').trim();
    const category = (product.category || '').trim();
    const price = Number(product.price ?? 0);
    const stock = Number(product.stock ?? 0);
    const imageUrl = uploadedImageUrl.trim();

    if (!name || name.length > 200) return 'Product name is required and must be 200 characters or less.';
    if (Number.isNaN(price) || price < 0) return 'Price must be a valid number greater than or equal to 0.';
    if (description.length > 2000) return 'Description must be 2000 characters or less.';
    if (category.length > 100) return 'Category must be 100 characters or less.';
    if (imageUrl.length > 1000) return 'Image URL must be 1000 characters or less.';
    if (!Number.isInteger(stock) || stock < 0) return 'Stock must be a whole number (0 or greater).';
    if (product.condition !== 'New' && product.condition !== 'Used') return 'Condition must be New or Used.';
    return null;
  };

  useEffect(() => {
    return () => {
      if (imagePreviewUrl && imagePreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      if (editImagePreviewUrl && editImagePreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(editImagePreviewUrl);
      }
    };
  }, [imagePreviewUrl, editImagePreviewUrl]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      setAuthChecking(true);
      setAuthError(null);
      setUser(u);

      if (!u) {
        setIsAdmin(false);
        setAuthChecking(false);
        return;
      }

      try {
        const adminRecord = await getDoc(doc(db, 'admins', u.uid));
        setIsAdmin(adminRecord.exists());
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `admins/${u.uid}`);
        setIsAdmin(false);
        setAuthError('Unable to verify admin access. Please try again.');
      } finally {
        setAuthChecking(false);
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user || !isAdmin) return;

    if (activeTab === 'products') {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
        setPanelError(null);
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'products');
        setPanelError('Unable to load products. Please refresh and try again.');
      });
    } else {
      const q = query(collection(db, 'serviceRequests'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        setServiceRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceRequest)));
        setPanelError(null);
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'serviceRequests');
        setPanelError('Unable to load service requests. Please refresh and try again.');
      });
    }
  }, [user, isAdmin, activeTab]);

  const handleLogin = async () => {
    try {
      setAuthError(null);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'auth/google-sign-in');
      setAuthError('Sign-in failed. Please allow the popup and try again.');
    }
  };

  const handleLogout = () => signOut(auth);

  const handleAddProduct = async () => {
    try {
      if (!newProduct.name || newProduct.price === undefined || newProduct.price === null) return;
      setPanelError(null);
      setIsSavingProduct(true);

      let imageUrl = (newProduct.imageUrl || '').trim();
      if (productImageFile) {
        const fileExt = productImageFile.name.split('.').pop() || 'jpg';
        const safeName = (newProduct.name || 'product')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const imageRef = ref(
          storage,
          `products/${user?.uid || 'admin'}/${Date.now()}-${safeName}.${fileExt}`,
        );
        await uploadBytes(imageRef, productImageFile, {
          contentType: productImageFile.type,
        });
        imageUrl = await getDownloadURL(imageRef);
      }

      const validationError = validateProductPayload(newProduct, imageUrl);
      if (validationError) {
        setPanelError(validationError);
        return;
      }

      await addDoc(collection(db, 'products'), {
        ...newProduct,
        name: newProduct.name?.trim(),
        description: (newProduct.description || '').trim(),
        category: (newProduct.category || '').trim(),
        price: Number(newProduct.price),
        stock: Number(newProduct.stock ?? 0),
        imageUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setIsAddingProduct(false);
      setNewProduct({
        name: '',
        description: '',
        price: 0,
        category: 'TV',
        condition: 'Used',
        imageUrl: '',
        stock: 1
      });
      setProductImageFile(null);
      if (imagePreviewUrl && imagePreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      setImagePreviewUrl(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'products');
      setPanelError('Unable to add product. Check Storage rules and try again.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPanelError('Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPanelError('Image size must be 5 MB or less.');
      return;
    }

    if (imagePreviewUrl && imagePreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setPanelError(null);
    setProductImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleStartEditProduct = (product: Product) => {
    setPanelError(null);
    setEditingProduct(product);
    setEditProduct({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      condition: product.condition,
      imageUrl: product.imageUrl,
      stock: product.stock,
    });
    setEditImageFile(null);
    if (editImagePreviewUrl && editImagePreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(editImagePreviewUrl);
    }
    setEditImagePreviewUrl(product.imageUrl || null);
  };

  const handleEditImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPanelError('Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPanelError('Image size must be 5 MB or less.');
      return;
    }

    if (editImagePreviewUrl && editImagePreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(editImagePreviewUrl);
    }

    setPanelError(null);
    setEditImageFile(file);
    setEditImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    try {
      setPanelError(null);
      setIsUpdatingProduct(true);

      let nextImageUrl = (editProduct.imageUrl || '').trim();
      if (editImageFile) {
        const fileExt = editImageFile.name.split('.').pop() || 'jpg';
        const safeName = (editProduct.name || 'product')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const imageRef = ref(
          storage,
          `products/${user?.uid || 'admin'}/${Date.now()}-${safeName}.${fileExt}`,
        );
        await uploadBytes(imageRef, editImageFile, {
          contentType: editImageFile.type,
        });
        nextImageUrl = await getDownloadURL(imageRef);
      }

      const validationError = validateProductPayload(editProduct, nextImageUrl);
      if (validationError) {
        setPanelError(validationError);
        return;
      }

      await updateDoc(doc(db, 'products', editingProduct.id), {
        name: editProduct.name?.trim(),
        description: (editProduct.description || '').trim(),
        category: (editProduct.category || '').trim(),
        condition: editProduct.condition,
        price: Number(editProduct.price),
        stock: Number(editProduct.stock ?? 0),
        imageUrl: nextImageUrl,
        updatedAt: serverTimestamp(),
      });

      if (
        editImageFile &&
        editingProduct.imageUrl &&
        editingProduct.imageUrl !== nextImageUrl &&
        (editingProduct.imageUrl.includes('firebasestorage.googleapis.com') ||
          editingProduct.imageUrl.startsWith('gs://'))
      ) {
        try {
          await deleteObject(ref(storage, editingProduct.imageUrl));
        } catch (cleanupError) {
          handleFirestoreError(cleanupError, OperationType.DELETE, `storage:${editingProduct.imageUrl}`);
          setPanelError('Product updated, but old image cleanup failed. You can remove it from Storage manually.');
        }
      }

      setEditingProduct(null);
      setEditProduct({});
      setEditImageFile(null);
      if (editImagePreviewUrl && editImagePreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(editImagePreviewUrl);
      }
      setEditImagePreviewUrl(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${editingProduct.id}`);
      setPanelError('Unable to update product right now.');
    } finally {
      setIsUpdatingProduct(false);
    }
  };

  const handleSeedDemoProducts = async () => {
    if (!confirm('Add demo products to fill all categories?')) return;

    try {
      setPanelError(null);
      setIsSeedingProducts(true);

      const existingNames = new Set(products.map((p) => p.name.trim().toLowerCase()));
      const productsToAdd = DEMO_PRODUCTS.filter(
        (product) => !existingNames.has(product.name.trim().toLowerCase()),
      );

      await Promise.all(
        productsToAdd.map((product) =>
          addDoc(collection(db, 'products'), {
            ...product,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }),
        ),
      );

      if (productsToAdd.length === 0) {
        setPanelError('Demo products already exist. No new items were added.');
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'products/demo-seed');
      setPanelError('Unable to add demo products right now.');
    } finally {
      setIsSeedingProducts(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      setPanelError(null);
      const productToDelete = products.find((p) => p.id === id);

      if (
        productToDelete?.imageUrl &&
        (productToDelete.imageUrl.includes('firebasestorage.googleapis.com') ||
          productToDelete.imageUrl.startsWith('gs://'))
      ) {
        try {
          await deleteObject(ref(storage, productToDelete.imageUrl));
        } catch (storageError) {
          handleFirestoreError(storageError, OperationType.DELETE, `storage:${productToDelete.imageUrl}`);
          setPanelError('Product deleted, but image cleanup failed. You can remove the image manually from Storage.');
        }
      }

      await deleteDoc(doc(db, 'products', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
      setPanelError('Unable to delete this product right now.');
    }
  };

  const handleUpdateStatus = async (id: string, status: ServiceRequest['status']) => {
    try {
      setPanelError(null);
      await updateDoc(doc(db, 'serviceRequests', id), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `serviceRequests/${id}`);
      setPanelError('Unable to update request status right now.');
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-100 px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center border border-neutral-200">
          <h1 className="text-2xl font-display font-bold mb-2">Checking Access...</h1>
          <p className="text-neutral-500">Please wait while we verify your admin permissions.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-100 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center border border-neutral-200"
        >
          <div className="w-16 h-16 bg-brand-yellow rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-8 h-8 text-neutral-900" />
          </div>
          <h1 className="text-2xl font-display font-bold mb-2">Admin Control Panel</h1>
          <p className="text-neutral-500 mb-8">Please sign in with your Google account to manage your shop's items and service requests.</p>
          {authError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {authError}
            </div>
          )}
          <button 
            onClick={handleLogin}
            className="w-full py-3 px-4 bg-brand-blue text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <LogIn size={20} />
            Sign in with Google
          </button>
        </motion.div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-100 px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center border border-neutral-200">
          <h1 className="text-2xl font-display font-bold mb-2">Access Denied</h1>
          <p className="text-neutral-500 mb-8">
            Your account is not listed in the admin registry.
          </p>
          <div className="mb-6 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-left text-sm">
            <div className="font-semibold text-neutral-800 mb-1">Debug Info</div>
            <div className="text-neutral-600 break-all">
              Signed in as: {user.email || 'No email'}
            </div>
            <div className="text-neutral-600 break-all">
              UID: {user.uid}
            </div>
            <div className="text-neutral-600 break-all">
              Required Firestore doc: admins/{user.uid}
            </div>
          </div>
          {authError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {authError}
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full py-3 px-4 bg-neutral-900 text-white rounded-xl font-medium hover:bg-neutral-700 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-yellow rounded-lg flex items-center justify-center">
              <Settings size={18} className="text-neutral-900" />
            </div>
            <h1 className="text-lg font-display font-bold">Admin Panel</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-neutral-500 hidden sm:block">{user.email}</span>
            <button onClick={handleLogout} className="p-2 text-neutral-400 hover:text-red-500 transition-colors">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        {panelError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {panelError}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white p-1 rounded-xl w-fit border border-neutral-200">
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'products' ? 'bg-brand-yellow text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <Package size={18} />
            Products
          </button>
          <button 
            onClick={() => setActiveTab('requests')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'requests' ? 'bg-brand-yellow text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'}`}
          >
            <ClipboardList size={18} />
            Service Requests
          </button>
        </div>

        {activeTab === 'products' ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold">Inventory Management</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSeedDemoProducts}
                  disabled={isSeedingProducts}
                  className="flex items-center gap-2 bg-brand-blue text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSeedingProducts ? 'Adding Demo...' : 'Add Demo Products'}
                </button>
                <button 
                  onClick={() => setIsAddingProduct(true)}
                  className="flex items-center gap-2 bg-brand-green text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  <Plus size={18} />
                  Add Product
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <motion.div 
                  layout
                  key={product.id} 
                  className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm group relative"
                >
                  <div className="aspect-video bg-neutral-100 rounded-xl mb-4 overflow-hidden">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300">
                        <Package size={40} />
                      </div>
                    )}
                  </div>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${product.condition === 'New' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                          {product.condition}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">{product.category}</span>
                      </div>
                      <h3 className="font-bold text-neutral-900 group-hover:text-brand-blue transition-colors">{product.name}</h3>
                      <p className="text-lg font-bold text-neutral-900 mt-1">{product.price} QAR</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button
                      onClick={() => handleStartEditProduct(product)}
                      className="p-2 text-neutral-400 hover:text-brand-blue transition-colors"
                    >
                      <Pencil size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {serviceRequests.map(req => (
                  <tr key={req.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-neutral-900">{req.customerName}</div>
                      <div className="text-sm text-neutral-500">{req.phoneNumber}</div>
                    </td>
                    <td className="px-6 py-4 text-neutral-600">{req.deviceType}</td>
                    <td className="px-6 py-4">
                      <select 
                        value={req.status}
                        onChange={(e) => handleUpdateStatus(req.id, e.target.value as ServiceRequest['status'])}
                        className={`text-xs font-bold px-2 py-1 rounded-full outline-none appearance-none cursor-pointer ${
                          req.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                          req.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 
                          req.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                          'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-500">
                      {req.createdAt?.toDate ? req.createdAt.toDate().toLocaleDateString() : 'Just now'}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-brand-blue hover:underline text-sm font-medium">Details</button>
                    </td>
                  </tr>
                ))}
                {serviceRequests.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-400">
                      No repair requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingProduct(false)}
              className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl p-8 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display font-bold">New Inventory Item</h2>
                <button onClick={() => setIsAddingProduct(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Product Name</label>
                  <input 
                    type="text" 
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    maxLength={200}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                    placeholder='e.g. Samsung 65" UHD TV'
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Price (QAR)</label>
                    <input 
                      type="number" 
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                      min={0}
                      step="0.01"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Condition</label>
                    <select 
                      value={newProduct.condition}
                      onChange={(e) => setNewProduct({ ...newProduct, condition: e.target.value as 'New' | 'Used' })}
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium appearance-none bg-white"
                    >
                      <option value="New">Brand New</option>
                      <option value="Used">Used/Pre-owned</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Category</label>
                    <select 
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium appearance-none bg-white"
                    >
                      <option value="TV">TV</option>
                      <option value="Appliances">Home Appliances</option>
                      <option value="Audio">Audio / Car Stereo</option>
                      <option value="Other">Other Electronics</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Stock Quantity</label>
                    <input 
                      type="number" 
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                      min={0}
                      step="1"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Product Image Upload</label>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageSelection}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium file:mr-4 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-neutral-700"
                  />
                  <p className="mt-2 text-xs text-neutral-500">
                    On mobile, this can open camera/gallery. On desktop, select image from your computer.
                  </p>
                  {imagePreviewUrl && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-2">
                      <img src={imagePreviewUrl} alt="Preview" className="h-40 w-full object-cover rounded-lg" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Image URL (optional fallback)</label>
                  <input 
                    type="text" 
                    value={newProduct.imageUrl}
                    onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                    maxLength={1000}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Description</label>
                  <textarea 
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    rows={4}
                    maxLength={2000}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium resize-none"
                    placeholder="Product details, specs, etc."
                  />
                </div>

                <button 
                  onClick={handleAddProduct}
                  disabled={isSavingProduct}
                  className="w-full py-4 bg-brand-yellow text-neutral-900 rounded-2xl font-bold hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSavingProduct ? 'Uploading Product...' : 'Post for Sale'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingProduct(null)}
              className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl p-8 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display font-bold">Edit Inventory Item</h2>
                <button onClick={() => setEditingProduct(null)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Product Name</label>
                  <input
                    type="text"
                    value={editProduct.name || ''}
                    onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                    maxLength={200}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Price (QAR)</label>
                    <input
                      type="number"
                      value={editProduct.price ?? 0}
                      onChange={(e) => setEditProduct({ ...editProduct, price: Number(e.target.value) })}
                      min={0}
                      step="0.01"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Condition</label>
                    <select
                      value={editProduct.condition || 'Used'}
                      onChange={(e) => setEditProduct({ ...editProduct, condition: e.target.value as 'New' | 'Used' })}
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium appearance-none bg-white"
                    >
                      <option value="New">Brand New</option>
                      <option value="Used">Used/Pre-owned</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Category</label>
                    <select
                      value={editProduct.category || 'TV'}
                      onChange={(e) => setEditProduct({ ...editProduct, category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium appearance-none bg-white"
                    >
                      <option value="TV">TV</option>
                      <option value="Appliances">Home Appliances</option>
                      <option value="Audio">Audio / Car Stereo</option>
                      <option value="Other">Other Electronics</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Stock Quantity</label>
                    <input
                      type="number"
                      value={editProduct.stock ?? 0}
                      onChange={(e) => setEditProduct({ ...editProduct, stock: Number(e.target.value) })}
                      min={0}
                      step="1"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Replace Product Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleEditImageSelection}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium file:mr-4 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-neutral-700"
                  />
                  {editImagePreviewUrl && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-2">
                      <img src={editImagePreviewUrl} alt="Edit preview" className="h-40 w-full object-cover rounded-lg" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Image URL (optional fallback)</label>
                  <input
                    type="text"
                    value={editProduct.imageUrl || ''}
                    onChange={(e) => setEditProduct({ ...editProduct, imageUrl: e.target.value })}
                    maxLength={1000}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-neutral-700 mb-2">Description</label>
                  <textarea
                    value={editProduct.description || ''}
                    onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })}
                    rows={4}
                    maxLength={2000}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-brand-yellow font-medium resize-none"
                  />
                </div>

                <button
                  onClick={handleUpdateProduct}
                  disabled={isUpdatingProduct}
                  className="w-full py-4 bg-brand-blue text-white rounded-2xl font-bold hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isUpdatingProduct ? 'Updating Product...' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
