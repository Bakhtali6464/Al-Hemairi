import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Wrench, Menu, X, Phone, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Repairs', path: '/#repair' },
    { name: 'Admin', path: '/admin' },
  ];

  return (
    <nav className="fixed top-6 left-0 right-0 z-50 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/80 backdrop-blur-xl border border-white/20 shadow-lg rounded-3xl h-16 flex items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-yellow rounded-lg flex items-center justify-center shadow-md">
              <span className="font-black text-neutral-950 text-sm">AH</span>
            </div>
            <span className="hidden sm:block font-display font-black text-neutral-950 tracking-tight text-lg underline decoration-brand-yellow decoration-4 underline-offset-2">
              AL HEMAIRI
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link 
                key={link.name}
                to={link.path}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  location.pathname === link.path 
                  ? 'bg-neutral-100 text-brand-blue' 
                  : 'text-neutral-500 hover:text-neutral-950 hover:bg-neutral-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <a 
              href="tel:50515191" 
              className="bg-brand-blue text-white p-2.5 rounded-xl hover:scale-105 transition-transform"
              title="Call Us"
            >
              <Phone size={18} />
            </a>
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-neutral-900"
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-20 left-4 right-4 bg-white rounded-3xl shadow-2xl border border-neutral-100 p-6 flex flex-col gap-4 overflow-hidden"
          >
            {navLinks.map(link => (
              <Link 
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="text-2xl font-display font-black text-neutral-950 flex items-center justify-between"
              >
                {link.name}
                <div className="w-2 h-2 bg-brand-yellow rounded-full" />
              </Link>
            ))}
            <div className="pt-6 mt-2 border-t border-neutral-100 flex flex-col gap-3">
               <div className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Store Hours</div>
               <div className="text-sm font-medium text-neutral-600">Sat—Thu: 9AM — 10PM</div>
               <div className="text-sm font-medium text-neutral-600">Fri: 4PM — 10PM</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
