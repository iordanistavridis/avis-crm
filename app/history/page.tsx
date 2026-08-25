'use client';

import { useState, useEffect } from 'react';
import { Sale } from '@/types/sale';
import Link from 'next/link';

export default function HistoryPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSale, setSelectedSale] = useState<any | null>(null);

  const fetchSales = () => {
    fetch('/api/sales')
      .then((res) => res.json())
      .then((data) => setSales(data));
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedSale) return;

    const formData = new FormData(e.currentTarget);
    const updatedData = {
      fullName: formData.get('fullName'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      purchasedCar: formData.get('purchasedCar'),
      interestCar: formData.get('interestCar'),
      profit: Number(formData.get('profit')),
      workDone: formData.get('workDone'),
      garageReturn: formData.get('garageReturn'), // Προσθήκη του πεδίου συνεργείου
    };

    try {
      const res = await fetch(`/api/sales?id=${selectedSale.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });

      if (res.ok) {
        alert('Η εγγραφή ενημερώθηκε επιτυχώς!');
        setSelectedSale(null);
        fetchSales();
      } else {
        alert('Σφάλμα κατά την ενημέρωση.');
      }
    } catch (error) {
      console.error(error);
      alert('Σφάλμα σύνδεσης με τον διακομιστή.');
    }
  };

  const handleDelete = async () => {
    if (!selectedSale) return;

    if (confirm('Είσαι σίγουρος ότι θέλεις να διαγράψεις αυτή την εγγραφή;')) {
      try {
        const res = await fetch(`/api/sales?id=${selectedSale.id}`, {
          method: 'DELETE',
        });

        if (res.ok) {
          setSales(sales.filter((s: any) => s.id !== selectedSale.id));
          setSelectedSale(null);
          alert('Η εγγραφή διαγράφηκε επιτυχώς.');
        } else {
          alert('Σφάλμα κατά τη διαγραφή.');
        }
      } catch (error) {
        console.error(error);
        alert('Σφάλμα σύνδεσης με τον διακομιστή.');
      }
    }
  };

  const filteredSales = sales.filter((s: any) => {
    const query = searchQuery.toLowerCase();
    return (
      (s.fullName && s.fullName.toLowerCase().includes(query)) ||
      (s.phone && s.phone.toLowerCase().includes(query)) ||
      (s.email && s.email.toLowerCase().includes(query)) ||
      (s.purchasedCar && s.purchasedCar.toLowerCase().includes(query)) ||
      (s.interestCar && s.interestCar.toLowerCase().includes(query)) ||
      (s.workDone && s.workDone.toLowerCase().includes(query)) ||
      (s.date && s.date.includes(query))
    );
  });

  return (
    <main className="min-h-screen bg-gray-50 p-8 text-gray-900">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">Πλήρες Ιστορικό Πωλήσεων</h1>
            <p className="text-sm text-gray-500">Κάνε κλικ σε οποιαδήποτε καταχώρηση για προβολή, επεξεργασία ή διαγραφή</p>
          </div>
          <Link href="/" className="bg-gray-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-900 transition">
            ← Πίσω στη Φόρμα
          </Link>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border">
          <input
            type="text"
            placeholder="🔍 Αναζήτηση με όνομα, τηλέφωνο, email, αυτοκίνητο, ημερομηνία..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-gray-50"
          />
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b text-xs text-gray-600 uppercase tracking-wider">
                  <th className="p-4">Ημερομηνία</th>
                  <th className="p-4">Πελάτης</th>
                  <th className="p-4">Τηλέφωνο / Email</th>
                  <th className="p-4">Ενδιαφέρον</th>
                  <th className="p-4">Πληρωμή</th>
                  <th className="p-4">Αυτοκίνητο Αγοράς</th>
                  <th className="p-4">Χιλιόμετρα</th>
                  <th className="p-4">Καύσιμο</th>
                  <th className="p-4">Αξία (€)</th>
                  <th className="p-4">Εργασίες</th>
                  <th className="p-4">Κέρδος (€)</th>
                  <th className="p-4">Συνεργείο</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredSales.length > 0 ? (
                  filteredSales.map((sale: any, index: number) => (
                    <tr 
                      key={sale.id || index} 
                      onClick={() => setSelectedSale(sale)}
                      className="hover:bg-blue-50/60 cursor-pointer transition h-16"
                    >
                      <td className="p-4 text-gray-500 whitespace-nowrap">{sale.date || '-'}</td>
                      <td className="p-4 font-semibold text-gray-800 whitespace-nowrap">{sale.fullName}</td>
                      <td className="p-4 text-gray-600 whitespace-nowrap">
                        <div className="font-medium">{sale.phone || '-'}</div>
                        <div className="text-xs text-gray-400">{sale.email || ''}</div>
                      </td>
                      <td className="p-4 text-gray-700 whitespace-nowrap">{sale.interestCar || '-'}</td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          sale.paymentMethod === 'Μετρητά' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {sale.paymentMethod}
                        </span>
                      </td>
                      <td className="p-4 font-medium text-gray-800 whitespace-nowrap">{sale.purchasedCar || '-'}</td>
                      <td className="p-4 text-gray-600 whitespace-nowrap">
                        {sale.mileage ? sale.mileage.toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-gray-600 whitespace-nowrap">{sale.fuelType || '-'}</td>
                      <td className="p-4 font-semibold text-gray-800 whitespace-nowrap">
                        {sale.purchaseValue ? `€${sale.purchaseValue.toLocaleString()}` : '-'}
                      </td>
                      <td className="p-4 text-gray-600 text-xs max-w-[200px] truncate" title={sale.workDone}>
                        {sale.workDone || '-'}
                      </td>
                      <td className="p-4 font-bold text-green-600 whitespace-nowrap">
                        {sale.profit ? `€${sale.profit.toLocaleString()}` : '€0'}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          sale.garageReturn === 'Ναι' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-gray-50 text-gray-600 border border-gray-200'
                        }`}>
                          {sale.garageReturn || 'Όχι'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={12} className="p-8 text-center text-gray-400">
                      Δεν βρέθηκαν αποτελέσματα για την αναζήτησή σας.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal Προβολής, Επεξεργασίας & Διαγραφής */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-2xl w-full max-w-2xl shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Επεξεργασία Καταχώρησης</h2>
                <p className="text-xs text-gray-500">Πελάτης: {selectedSale.fullName}</p>
              </div>
              <button 
                onClick={() => setSelectedSale(null)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleUpdate}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600">Ονοματεπώνυμο</label>
                  <input name="fullName" type="text" defaultValue={selectedSale.fullName} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Τηλέφωνο</label>
                  <input name="phone" type="text" defaultValue={selectedSale.phone} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Email</label>
                  <input name="email" type="text" defaultValue={selectedSale.email} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Αυτοκίνητο Αγοράς</label>
                  <input name="purchasedCar" type="text" defaultValue={selectedSale.purchasedCar} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Αυτοκίνητο Ενδιαφέροντος</label>
                  <input name="interestCar" type="text" defaultValue={selectedSale.interestCar} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Κέρδος (€)</label>
                  <input name="profit" type="number" defaultValue={selectedSale.profit} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-600">Εργασίες Συνεργείου</label>
                  <textarea name="workDone" defaultValue={selectedSale.workDone} rows={3} className="w-full p-2.5 border rounded-lg text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">Επιστροφή στο Συνεργείο</label>
                  <select 
                    name="garageReturn" 
                    defaultValue={selectedSale.garageReturn || 'Όχι'} 
                    className="w-full p-2.5 border rounded-lg text-sm mt-1 bg-white font-medium"
                  >
                    <option value="Όχι">Όχι</option>
                    <option value="Ναι">Ναι</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <button 
                  type="button" 
                  onClick={handleDelete}
                  className="px-5 py-2.5 text-sm bg-red-50 text-red-600 font-semibold rounded-lg hover:bg-red-100 transition"
                >
                  🗑️ Διαγραφή
                </button>

                <div className="flex gap-3">
                  <button 
                    type="button" 
                    onClick={() => setSelectedSale(null)} 
                    className="px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
                  >
                    Άκυρο
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                  >
                    Αποθήκευση Αλλαγών
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
