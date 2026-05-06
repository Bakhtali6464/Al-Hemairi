import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Tv, 
  Settings, 
  Smartphone, 
  Speaker, 
  Wrench, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Phone, 
  Send,
  CheckCircle2,
  ChevronRight,
  Monitor,
  Mic,
  Star
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Link } from 'react-router-dom';

export default function Home() {
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    deviceType: 'TV',
    issue: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (formData.customerName.trim().length === 0 || formData.customerName.trim().length > 100) {
      setSubmitError('Name is required and must be 100 characters or less.');
      return;
    }
    if (formData.phoneNumber.trim().length === 0 || formData.phoneNumber.trim().length > 30) {
      setSubmitError('Phone number is required and must be 30 characters or less.');
      return;
    }
    if (formData.deviceType.trim().length === 0 || formData.deviceType.trim().length > 100) {
      setSubmitError('Device type is required and must be 100 characters or less.');
      return;
    }
    if (formData.issue.length > 1000) {
      setSubmitError('Issue description must be 1000 characters or less.');
      return;
    }
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'serviceRequests'), {
        customerName: formData.customerName.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        deviceType: formData.deviceType.trim(),
        issue: formData.issue.trim(),
        status: 'Pending',
        createdAt: serverTimestamp()
      });
      setIsSuccess(true);
      setFormData({ customerName: '', phoneNumber: '', deviceType: 'TV', issue: '' });
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'serviceRequests');
      setSubmitError('Unable to submit your request right now. Please try again in a moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-950 via-neutral-900/90 to-neutral-950 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80&w=2000" 
            alt="Electronics repair" 
            loading="eager"
            className="w-full h-full object-cover grayscale opacity-30"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-brand-yellow/10 text-brand-yellow px-4 py-2 rounded-full border border-brand-yellow/20 mb-6">
              <span className="w-2 h-2 bg-brand-yellow rounded-full animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest">Expert Repair in Qatar</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-black text-white leading-[0.95] mb-8">
              Al Hemairi <span className="text-brand-yellow">Trading</span>
            </h1>
            <p className="text-xl text-neutral-400 mb-10 max-w-lg leading-relaxed">
              Your trusted partner for home appliance repairs and top-quality electronics in Doha. We fix TVs, car stereos, and more.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/shop" 
                className="px-8 py-5 bg-brand-yellow text-neutral-950 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-yellow-400 transition-all hover:shadow-[0_0_20px_rgba(255,207,0,0.3)] active:scale-95"
              >
                Browse Shop <ChevronRight size={20} />
              </Link>
              <a 
                href="#repair" 
                className="px-8 py-5 border-2 border-white/10 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/5 transition-all text-sm md:text-base active:scale-95"
              >
                Book Repair
              </a>
            </div>
          </motion.div>

          <motion.div 
             initial={{ opacity: 0, scale: 0.8 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ duration: 0.8, delay: 0.2 }}
             className="hidden lg:block relative"
          >
            <div className="relative z-10 rounded-[3rem] overflow-hidden border-8 border-white/5 shadow-2xl p-2 bg-white/5 backdrop-blur-md">
              <img 
                src="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1000" 
                className="rounded-[2.5rem] w-full" 
                alt="Workshop"
                loading="lazy"
              />
              <div className="absolute bottom-8 left-8 right-8 bg-black/60 backdrop-blur-xl p-6 rounded-3xl border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-neutral-900 bg-neutral-700" />
                    ))}
                  </div>
                  <div>
                    <div className="text-white font-bold">1,200+ Happy Clients</div>
                    <div className="text-white/60 text-xs">Trusted repair services in Al Muaither</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-black text-neutral-900 mb-4">What We Do</h2>
          <p className="text-neutral-500 max-w-2xl mx-auto">From professional TV repairs to selling the latest home appliances, we cover all your electronic needs.</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { icon: <Monitor className="text-brand-blue" />, title: "TV Repair", desc: "Expert screen and component repairs for all major brands including Samsung, LG, and Sony." },
            { icon: <Mic className="text-brand-red" />, title: "Car Stereo", desc: "Professional installation and repair of high-quality car audio systems and speakers." },
            { icon: <Tv className="text-brand-yellow" />, title: "Appliances", desc: "Service and sales of washing machines, fridges, microwaves, and more." },
            { icon: <Wrench className="text-brand-green" />, title: "Service & Maintenance", desc: "Expert maintenance to keep your electronics running like new for years." },
            { icon: <CheckCircle2 className="text-brand-blue" />, title: "New Items", desc: "A wide selection of the latest brand-new electronics with warranty." },
            { icon: <ShieldCheck className="text-neutral-600" />, title: "Used Items", desc: "Quality pre-owned electronics at unbeatable prices, fully tested and verified." },
          ].map((service, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -5 }}
              className="p-8 bg-neutral-50 rounded-[2.5rem] border border-neutral-100 hover:shadow-xl transition-all"
            >
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-6">
                {service.icon}
              </div>
              <h3 className="text-xl font-display font-bold mb-3">{service.title}</h3>
              <p className="text-neutral-500 text-sm leading-relaxed">{service.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Repair Booking Form */}
      <section id="repair" className="py-24 bg-neutral-950 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-brand-yellow/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-brand-blue/5 blur-[100px] rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-6xl font-display font-black text-white mb-8 leading-[0.9]">
                Repair Service <span className="text-brand-yellow">Booking</span>
              </h2>
              <p className="text-neutral-400 mb-10 text-lg">
                Tell us about your device issue and we'll get back to you with a quote within 24 hours. Free diagnostic for local Doha customers.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-yellow">
                    <Clock size={24} />
                  </div>
                  <div>
                    <div className="text-white font-bold">Fast Turnaround</div>
                    <div className="text-neutral-500 text-sm">Most repairs finished in 48 hours</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-blue">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <div className="text-white font-bold">Warranty Included</div>
                    <div className="text-neutral-500 text-sm">90-day warranty on all repairs</div>
                  </div>
                </div>
              </div>
            </div>

            <motion.div 
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               className="bg-white rounded-[3rem] p-8 md:p-12"
            >
              {isSuccess ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={40} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Request Sent!</h3>
                  <p className="text-neutral-500">We will contact you shortly on your phone number.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitRequest} className="space-y-6">
                  {submitError && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {submitError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-neutral-700 mb-2">Name</label>
                      <input 
                        required
                        type="text" 
                        value={formData.customerName}
                        onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                        maxLength={100}
                        className="w-full px-5 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-brand-yellow outline-none font-medium"
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-neutral-700 mb-2">Phone Number</label>
                      <input 
                        required
                        type="tel" 
                        value={formData.phoneNumber}
                        onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                        maxLength={30}
                        className="w-full px-5 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-brand-yellow outline-none font-medium"
                        placeholder="+974 ..."
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Device Type</label>
                    <select 
                      value={formData.deviceType}
                      onChange={e => setFormData({ ...formData, deviceType: e.target.value })}
                      className="w-full px-5 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-brand-yellow outline-none font-medium appearance-none"
                    >
                      <option value="TV">LED / LCD TV</option>
                      <option value="Audio">Car Stereo / Audio</option>
                      <option value="Appliances">Home Appliance</option>
                      <option value="Other">Other Electronic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-neutral-700 mb-2">Describe the Issue</label>
                    <textarea 
                      required
                      rows={4}
                      value={formData.issue}
                      onChange={e => setFormData({ ...formData, issue: e.target.value })}
                      maxLength={1000}
                      className="w-full px-5 py-4 bg-neutral-100 border-none rounded-2xl focus:ring-2 focus:ring-brand-yellow outline-none font-medium resize-none"
                      placeholder="e.g. Screen is flickering, not turning on..."
                    />
                  </div>
                  <button 
                    disabled={isSubmitting}
                    className="w-full py-5 bg-brand-yellow text-neutral-950 rounded-2xl font-black text-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 group"
                  >
                    Submit Booking <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Info Sections */}
      <section className="py-24 bg-neutral-50 px-4">
        <div className="max-w-7xl mx-auto rounded-[3rem] bg-brand-yellow p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12 border-4 border-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 blur-[100px] rounded-full" />
          <div className="max-w-xl relative z-10">
            <h2 className="text-4xl md:text-6xl font-display font-black text-neutral-950 mb-6 leading-tight uppercase tracking-tighter">
              Quality Gadgets <br />Best Prices
            </h2>
            <p className="text-xl text-neutral-800 font-medium mb-8">
              We sell both new and verified pre-owned electronics. Visit our shop in Doha today.
            </p>
            <Link to="/shop" className="inline-flex items-center gap-2 bg-neutral-950 text-white px-8 py-4 rounded-2xl font-bold hover:scale-105 transition-transform">
              Visit Online Shop <ChevronRight size={20} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0">
             <div className="w-32 h-32 bg-white/30 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center text-center p-4">
               <div className="text-3xl font-black text-neutral-950">10+</div>
               <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-800">Years Exp</div>
             </div>
             <div className="w-32 h-32 bg-neutral-950 rounded-3xl flex flex-col items-center justify-center text-center p-4 shadow-xl">
               <div className="text-3xl font-black text-brand-yellow">24h</div>
               <div className="text-[10px] font-bold uppercase tracking-widest text-white/50">Response</div>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}
