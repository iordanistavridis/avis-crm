'use client';

import { useState, useEffect } from 'react';
import { Sale } from '@/types/sale';
import Link from 'next/link';

type FilterType = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all';

export default function ReportsPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    fetch('/api/sales')
      .then((res) => res.json())
      .then((data) => setSales(data));
  }, []);

  // Λογική φιλτραρίσματος βάσει πραγματικής ημερομηνίας
  const filteredSales = sales.filter((s) => {
    if (filter === 'all') return true;
    const sDate = s.date ? new Date(s.date) : new Date();
    const now = new Date(); // Χρήση της τρέχουσας ημερομηνίας συστήματος

    if (filter === 'daily') return sDate.toDateString() === now.toDateString();
    if (filter === 'weekly') return (now.getTime() - sDate.getTime()) / (1000 * 3600 * 24) <= 7;
    if (filter === 'monthly') return sDate.getMonth() === now.getMonth() && sDate.getFullYear() === now.getFullYear();
    if (filter === 'yearly') return sDate.getFullYear() === now.getFullYear();
    return true;
  });

  // Υπολογισμοί KPI
  const totalSales = filteredSales.length;
  const totalProfit = filteredSales.reduce((acc, curr) => acc + (curr.profit || 0), 0);
  const totalValue = filteredSales.reduce((acc, curr) => acc + (curr.purchaseValue || 0), 0);
  const avgProfit = totalSales > 0 ? totalProfit / totalSales : 0;

  // 1. Κατανομή Τρόπων Πληρωμής
  const cashCount = filteredSales.filter(s => s.paymentMethod === 'Μετρητά').length;
  const loanCount = filteredSales.filter(s => s.paymentMethod === 'Δάνειο').length;
  const cashPercent = totalSales > 0 ? (cashCount / totalSales) * 100 : 0;
  const loanPercent = totalSales > 0 ? (loanCount / totalSales) * 100 : 0;

  // 2. Κατανομή Καυσίμων (Βενζίνη, Diesel, Hybrid, Electric)
  const fuelTypes = ['Βενζίνη', 'Diesel', 'Hybrid', 'Electric'] as const;
  const fuelCounts = fuelTypes.map(fuel => {
    const count = filteredSales.filter(s => s.fuelType === fuel).length;
    const percent = totalSales > 0 ? (count / totalSales) * 100 : 0;
    return { fuel, count, percent };
  });

  // 3. Επιστροφές Συνεργείου
  const garageYesCount = filteredSales.filter(s => s.garageReturn === 'Ναι').length;
  const garageNoCount = filteredSales.filter(s => s.garageReturn === 'Όχι' || !s.garageReturn).length;
  const garageYesPercent = totalSales > 0 ? (garageYesCount / totalSales) * 100 : 0;

  return (
    <main className="min-h-screen bg-gray-50 p-8 text-gray-900">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header & Back Button */}
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">📊 Business Intelligence & Reports</h1>
            <p className="text-sm text-gray-500">Πλήρης οικονομική και επιχειρησιακή ανάλυση δεδομένων</p>
          </div>
          <Link href="/" className="bg-gray-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-950 transition">
            ← Πίσω στην Αρχική
          </Link>
        </div>

        {/* Tabs Φιλτραρίσματος */}
        <div className="flex flex-wrap gap-2 bg-white p-4 rounded-xl shadow-sm border">
          {(['daily', 'weekly', 'monthly', 'yearly', 'all'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition ${
                filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {f === 'daily' ? 'Ημερήσιο' : f === 'weekly' ? 'Εβδομαδιαίο' : f === 'monthly' ? 'Μηνιαίο' : f === 'yearly' ? 'Ετήσιο' : 'Όλα'}
            </button>
          ))}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-green-500">
            <p className="text-xs text-gray-500 font-medium">Συνολικό Κέρδος</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">€{totalProfit.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-blue-500">
            <p className="text-xs text-gray-500 font-medium">Συνολική Αξία Πωλήσεων</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">€{totalValue.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-purple-500">
            <p className="text-xs text-gray-500 font-medium">Πλήθος Πωλήσεων</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{totalSales}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-l-4 border-l-orange-500">
            <p className="text-xs text-gray-500 font-medium">Μέσο Κέρδος / Πώληση</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">€{Math.round(avgProfit).toLocaleString()}</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* 1. Τρόποι Πληρωμής */}
          <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
            <h3 className="font-bold text-gray-800 border-b pb-2">💳 Κατανομή Τρόπων Πληρωμής</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 font-medium">Μετρητά</span>
                  <span className="font-semibold">{cashCount} πωλήσεις ({cashPercent.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${cashPercent}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 font-medium">Δάνειο</span>
                  <span className="font-semibold">{loanCount} πωλήσεις ({loanPercent.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${loanPercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Δημοφιλέστερα Καύσιμα */}
          <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
            <h3 className="font-bold text-gray-800 border-b pb-2">⛽ Κατανομή τύπων Καυσίμου</h3>
            <div className="space-y-3">
              {fuelCounts.map((item) => (
                <div key={item.fuel}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 font-medium">{item.fuel}</span>
                    <span className="font-semibold">{item.count} ({item.percent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-purple-500 h-full transition-all duration-500" 
                      style={{ width: `${item.percent}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Επιστροφές Συνεργείου */}
          <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4 md:col-span-2">
            <h3 className="font-bold text-gray-800 border-b pb-2">🔧 Επιχειρησιακός Δείκτης: Επιστροφές σε Συνεργείο</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 font-medium">Χωρίς επιστροφή (Όχι)</span>
                  <span className="font-semibold">{garageNoCount}</span>
                </div>
                <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden mb-3">
                  <div className="bg-emerald-500 h-full" style={{ width: `${100 - garageYesPercent}%` }}></div>
                </div>

                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 font-medium">Με επιστροφή (Ναι)</span>
                  <span className="font-semibold text-red-600">{garageYesCount} ({garageYesPercent.toFixed(1)}%)</span>
                </div>
                <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-full" style={{ width: `${garageYesPercent}%` }}></div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border flex flex-col justify-center items-center text-center">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Ποσοστό Προβλημάτων</p>
                <p className={`text-3xl font-extrabold mt-1 ${garageYesCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {garageYesPercent.toFixed(1)}%
                </p>
                <p className="text-xs text-gray-500 mt-1">των συνολικών παραδόσεων</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
