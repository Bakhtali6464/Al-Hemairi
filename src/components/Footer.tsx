import React from 'react';
import { MapPin, Phone, Instagram, Facebook, Mail, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-white pt-24 pb-12 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-brand-yellow rounded-xl flex items-center justify-center">
                <span className="font-black text-neutral-950">AH</span>
              </div>
              <span className="font-display font-black text-xl tracking-tight">AL HEMAIRI</span>
            </div>
            <p className="text-neutral-500 mb-8 max-w-xs leading-relaxed">
              Premium electronics trade and expert repair services in Doha, Qatar. Quality service you can trust since 2014.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="p-3 bg-white/5 rounded-2xl hover:bg-brand-blue transition-colors text-white/60 hover:text-white">
                <Instagram size={20} />
              </a>
              <a href="#" className="p-3 bg-white/5 rounded-2xl hover:bg-brand-blue transition-colors text-white/60 hover:text-white">
                <Facebook size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-brand-yellow uppercase tracking-widest text-sm">Services</h4>
            <ul className="space-y-4">
              <li><Link to="/#repair" className="text-neutral-500 hover:text-white transition-colors">TV Repair</Link></li>
              <li><Link to="/#repair" className="text-neutral-500 hover:text-white transition-colors">Car Stereo Repair</Link></li>
              <li><Link to="/#repair" className="text-neutral-500 hover:text-white transition-colors">Home Appliances</Link></li>
              <li><Link to="/shop" className="text-neutral-500 hover:text-white transition-colors">Buy New Items</Link></li>
              <li><Link to="/shop" className="text-neutral-500 hover:text-white transition-colors">Buy Used Items</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-brand-yellow uppercase tracking-widest text-sm">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="text-neutral-600 shrink-0" size={18} />
                <span className="text-neutral-400 text-sm">Al-Ruhayat Street, Al-Muaither, Doha, Qatar</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="text-neutral-600 shrink-0" size={18} />
                <a href="tel:50515191" className="text-neutral-400 text-sm hover:text-white">+974 5051 5191</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="text-neutral-600 shrink-0" size={18} />
                <a href="tel:70700460" className="text-neutral-400 text-sm hover:text-white">+974 7070 0460</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="text-neutral-600 shrink-0" size={18} />
                <span className="text-neutral-400 text-sm">info@alhemairi.qa</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-6 text-brand-yellow uppercase tracking-widest text-sm">Hours</h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <Clock className="text-neutral-600 shrink-0" size={18} />
                <div className="text-sm">
                  <span className="text-white font-bold block">Sat — Thu</span>
                  <span className="text-neutral-500">9:00 AM — 10:00 PM</span>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="text-neutral-600 shrink-0" size={18} />
                <div className="text-sm">
                  <span className="text-white font-bold block">Friday</span>
                  <span className="text-neutral-500">4:00 PM — 10:00 PM</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-neutral-600 text-xs text-center md:text-left">
            © 2014 — 2026 Al Hemairi Trading Co. All rights reserved. C.R. No: 109095/1
          </p>
          <div className="flex items-center gap-6 text-neutral-600 text-xs font-medium uppercase tracking-widest">
            <Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
