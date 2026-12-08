'use client';

import { useState, useEffect, useRef } from 'react';
import { Sale } from '@/types/sale';
import { Vehicle } from '@/types/vehicle';
import { getVehicles, updateVehicle } from '@/lib/db';
import Link from 'next/link';

export default function Home() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [inventoryVehicles, setInventoryVehicles] = useState<Vehicle[]>([]);
  const [note, setNote] = useState('');
  
  // States για τα custom dropdowns
  const [activeDropdown, setActiveDropdown] = useState<'interest' | 'purchased' | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const todayStr = new Date('2026-08-20').toISOString().split('T')[0];

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    interestCar: '',
    paymentMethod: 'Μετρητά' as 'Μετρητά' | 'Δάνειο',
    purchasedCarId: '',
    purchasedCar: '',
    mileage: 0,
    fuelType: 'Βενζίνη' as 'Βενζίνη' | 'Diesel' | 'Hybrid' | 'Electric',
    purchaseValue: 0,
    workDone: '',
    profit: 0,
    garageReturn: 'Όχι' as 'Ναι' | 'Όχι',
    date: todayStr,
  });

  useEffect(() => {
    fetch('/api/sales')
      .then((res) => res.json())
      .then((data) => setSales(data))
      .catch((err) => console.log('Error loading sales:', err));

    getVehicles()
      .then((data) => setInventoryVehicles(data))
      .catch((err) => console.log('Error loading inventory:', err));

    // Κλείσιμο του dropdown αν ο χρήστης κάνει κλικ εκτός αυτού
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAiParse = async () => {
    const res = await fetch('/api/ai-parse', {
      method: 'POST',
      body: JSON.stringify({ text: note }),
    });
    const data = await res.json();
    setForm(prev => ({ 
      ...prev, 
      ...data, 
      date: data.date || todayStr 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const res = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const newSale = await res.json();
    setSales([...sales, newSale]);

    if (form.purchasedCarId) {
      const selectedVeh = inventoryVehicles.find(v => v.id === form.purchasedCarId);
      if (selectedVeh) {
        await updateVehicle(form.purchasedCarId, {
          ...selectedVeh,
          status: 'Πουλημένο'
        });
      }
    }

    setForm({
      fullName: '', phone: '', email: '', interestCar: '',
      paymentMethod: 'Μετρητά', purchasedCarId: '', purchasedCar: '', mileage: 0,
      fuelType: 'Βενζίνη', purchaseValue: 0, workDone: '',
      profit: 0, garageReturn: 'Όχι', date: todayStr,
    });
  };

  const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);
  const totalValue = sales.reduce((acc, curr) => acc + curr.purchaseValue, 0);

  const availableInventory = inventoryVehicles.filter(v => v.status !== 'Πουλημένο');

  const filteredInterestCars = inventoryVehicles.filter(v => 
    v.model.toLowerCase().includes(form.interestCar.toLowerCase())
  );
  const filteredPurchasedCars = availableInventory.filter(v => 
    v.model.toLowerCase().includes(form.purchasedCar.toLowerCase()) ||
    (v.plateNumber && v.plateNumber.toLowerCase().includes(form.purchasedCar.toLowerCase()))
  );

  return (
    <main className="min-h-screen bg-gray-50 p-8 text-gray-900" ref={dropdownRef}>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header & Dashboard */}
        <header className="flex flex-col lg:flex-row justify-between items-center bg-white p-6 rounded-xl shadow-sm border gap-4">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">Avis Sales CRM & ERP</h1>
            <p className="text-sm text-gray-500">Σύστημα διαχείρισης πωλήσεων και διασύνδεσης στόλου</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-blue-50 px-3 py-2 rounded-lg border border-blue-100 text-right">
              <p className="text-[10px] text-blue-600 font-medium uppercase">Συνολικό Κέρδος</p>
              <p className="text-base font-bold">€{totalProfit.toLocaleString()}</p>
            </div>
            <div className="bg-green-50 px-3 py-2 rounded-lg border border-green-100 text-right">
              <p className="text-[10px] text-green-600 font-medium uppercase">Συνολική Αξία</p>
              <p className="text-base font-bold">€{totalValue.toLocaleString()}</p>
            </div>
            
            <Link
              href="/inventory"
              className="bg-slate-900 text-white px-3.5 py-2.5 rounded-lg text-xs font-semibold hover:bg-slate-800 transition flex items-center gap-1.5 shadow-sm border border-slate-800 whitespace-nowrap"
            >
              📦 Διαχείριση Στόλου
            </Link>
            <Link
              href="/reports"
              className="bg-purple-600 text-white px-3.5 py-2.5 rounded-lg text-xs font-semibold hover:bg-purple-700 transition flex items-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              📊 Reports
            </Link>
            <Link
              href="/history"
              className="bg-blue-600 text-white px-3.5 py-2.5 rounded-lg text-xs font-semibold hover:bg-blue-700 transition flex items-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              📜 Προβολή Ιστορικού
            </Link>
          </div>
        </header>

        {/* AI Smart Paste Section */}
        <section className="bg-purple-50 p-6 rounded-xl border border-purple-200 shadow-sm">
          <h3 className="font-bold text-purple-900 mb-2">✨ AI Smart Paste</h3>
          <textarea
            className="w-full p-2 border rounded-md bg-white text-sm"
            rows={2}
            placeholder="Επικόλλησε σημειώσεις (π.χ. Όνομα: Γιάννης, αυτοκίνητο: i20, κέρδος: 1200, τηλ: 6912345678)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button 
            type="button"
            onClick={handleAiParse}
            className="mt-2 bg-purple-600 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-purple-700 transition"
          >
            Ανάλυση με AI
          </button>
        </section>

        {/* Form Section */}
        <section className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Νέα Καταχώριση Πώλησης</h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="flex flex-col space-y-1 md:col-span-3 bg-gray-50 p-3 rounded-md border">
              <label className="text-xs font-semibold text-gray-600">Ημερομηνία Πώλησης</label>
              <input 
                type="date" 
                value={form.date} 
                onChange={(e) => setForm({ ...form, date: e.target.value })} 
                className="border p-2 rounded-md bg-white" 
                required 
              />
            </div>

            <input type="text" placeholder="Ονοματεπώνυμο Πελάτη" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required className="border p-2 rounded-md" />
            <input type="text" placeholder="Τηλέφωνο" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border p-2 rounded-md" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border p-2 rounded-md" />
            
            {/* Custom Autocomplete: Αυτοκίνητο Ενδιαφέροντος */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Αυτοκίνητο Ενδιαφέροντος" 
                value={form.interestCar} 
                onFocus={() => setActiveDropdown('interest')}
                onChange={(e) => {
                  setForm({ ...form, interestCar: e.target.value });
                  setActiveDropdown('interest');
                }} 
                className="border p-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500" 
              />
              {activeDropdown === 'interest' && filteredInterestCars.length > 0 && (
                <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                  {filteredInterestCars.map((veh) => (
                    <li
                      key={veh.id}
                      onClick={() => {
                        setForm({ ...form, interestCar: veh.model });
                        setActiveDropdown(null);
                      }}
                      className="px-4 py-2.5 text-sm hover:bg-blue-50 hover:text-blue-600 cursor-pointer border-b border-gray-50 last:border-none transition flex justify-between items-center"
                    >
                      <span>{veh.model}</span>
                      <span className="text-xs text-gray-400 font-mono">{veh.plateNumber || veh.vin || ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            
            <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as any })} className="border p-2 rounded-md bg-white">
              <option value="Μετρητά">Μετρητά</option>
              <option value="Δάνειο">Δάνειο</option>
            </select>
            
            {/* Custom Autocomplete: Αυτοκίνητο που αγόρασε */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Αυτοκίνητο που αγόρασε (από Στόλο)" 
                value={form.purchasedCar} 
                onFocus={() => setActiveDropdown('purchased')}
                onChange={(e) => {
                  setForm({ ...form, purchasedCar: e.target.value, purchasedCarId: '' });
                  setActiveDropdown('purchased');
                }} 
                className="border p-2 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-blue-900" 
              />
              {activeDropdown === 'purchased' && filteredPurchasedCars.length > 0 && (
                <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                  {filteredPurchasedCars.map((veh) => (
                    <li
                      key={veh.id}
                      onClick={() => {
                        setForm({ 
                          ...form, 
                          purchasedCar: veh.model, 
                          purchasedCarId: veh.id || '',
                          purchaseValue: veh.purchaseValue || form.purchaseValue,
                          mileage: veh.mileage || form.mileage,
                          fuelType: veh.fuelType || form.fuelType
                        });
                        setActiveDropdown(null);
                      }}
                      className="px-4 py-2.5 text-sm hover:bg-blue-50 hover:text-blue-600 cursor-pointer border-b border-gray-50 last:border-none transition flex justify-between items-center"
                    >
                      <div>
                        <div className="font-semibold">{veh.model}</div>
                        <div className="text-xs text-gray-400">{veh.plateNumber} • Κόστος: €{veh.purchaseValue}</div>
                      </div>
                      <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">{veh.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <input type="number" placeholder="Χιλιόμετρα" value={form.mileage || ''} onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} className="border p-2 rounded-md" />
            
            <select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value as any })} className="border p-2 rounded-md bg-white">
              <option value="Βενζίνη">Βενζίνη</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
            
            <input type="number" placeholder="Αξία Αγοράς (€)" value={form.purchaseValue || ''} onChange={(e) => setForm({ ...form, purchaseValue: Number(e.target.value) })} className="border p-2 rounded-md" />
            <input type="text" placeholder="Εργασίες πριν την παραλαβή" value={form.workDone} onChange={(e) => setForm({ ...form, workDone: e.target.value })} className="border p-2 rounded-md" />
            <input type="number" placeholder="Κέρδος στα ταμεία (€)" value={form.profit || ''} onChange={(e) => setForm({ ...form, profit: Number(e.target.value) })} className="border p-2 rounded-md" />
            
            <div className="flex items-center gap-2 border p-2 rounded-md bg-gray-50">
              <span className="text-sm text-gray-600">Επιστροφή συνεργείο:</span>
              <select value={form.garageReturn} onChange={(e) => setForm({ ...form, garageReturn: e.target.value as any })} className="border p-1 rounded-md bg-white">
                <option value="Όχι">Όχι</option>
                <option value="Ναι">Ναι</option>
              </select>
            </div>
            
            <div className="md:col-span-3">
              <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-md font-semibold hover:bg-blue-700 transition">Αποθήκευση Πώλησης & Ενημέρωση Στόλου</button>
            </div>
          </form>
        </section>

      </div>
    </main>
  );
}