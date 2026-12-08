'use client';

import { useState, useEffect, useRef } from 'react';
import { getVehicles, addVehicle, updateVehicle, deleteVehicle } from '../../lib/db';
import { Vehicle, VehicleExpense } from '../../types/vehicle';
import Link from 'next/link';

export default function InventoryPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [carsList, setCarsList] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('Όλα');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [newExpDesc, setNewExpDesc] = useState('');
  const [newExpAmount, setNewExpAmount] = useState<number | ''>('');

  const initialFormState: Omit<Vehicle, 'id'> = {
    model: '',
    vin: '',
    plateNumber: '',
    year: new Date().getFullYear(),
    cc: undefined,
    hp: undefined,
    color: '',
    transmission: 'Χειροκίνητο',
    supplier: '',
    notes: '',
    mileage: undefined,
    fuelType: 'Βενζίνη',
    status: 'Σε προετοιμασία',
    purchaseValue: 0,
    prepCost: 0,
    expenses: [],
  };

  const [newVehicle, setNewVehicle] = useState<Omit<Vehicle, 'id'>>(initialFormState);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const data = await getVehicles();
      setVehicles(data);
    } catch (error) {
      console.error('Σφάλμα κατά τη φόρτωση του στόλου:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();

    fetch('/api/cars')
      .then((res) => res.json())
      .then((data) => setCarsList(data))
      .catch((err) => console.log('Error loading cars list:', err));

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setNewVehicle(initialFormState);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (vehicle: Vehicle) => {
    setEditingId(vehicle.id || null);
    setNewVehicle({
      model: vehicle.model,
      vin: vehicle.vin || '',
      plateNumber: vehicle.plateNumber || '',
      year: vehicle.year,
      cc: vehicle.cc,
      hp: vehicle.hp,
      color: vehicle.color || '',
      transmission: vehicle.transmission || 'Χειροκίνητο',
      supplier: vehicle.supplier || '',
      notes: vehicle.notes || '',
      mileage: vehicle.mileage,
      fuelType: vehicle.fuelType,
      status: vehicle.status,
      purchaseValue: vehicle.purchaseValue,
      prepCost: vehicle.prepCost,
      expenses: vehicle.expenses || [],
    });
    setIsModalOpen(true);
  };

  const handleAddExpense = () => {
    if (!newExpDesc || !newExpAmount) return;
    const expenseItem: VehicleExpense = {
      id: Date.now().toString(),
      description: newExpDesc,
      amount: Number(newExpAmount),
    };
    const updatedExpenses = [...(newVehicle.expenses || []), expenseItem];
    const totalExpensesSum = updatedExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    setNewVehicle({
      ...newVehicle,
      expenses: updatedExpenses,
      prepCost: totalExpensesSum,
    });
    setNewExpDesc('');
    setNewExpAmount('');
  };

  const handleRemoveExpense = (expenseId: string) => {
    const updatedExpenses = (newVehicle.expenses || []).filter((e) => e.id !== expenseId);
    const totalExpensesSum = updatedExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    setNewVehicle({
      ...newVehicle,
      expenses: updatedExpenses,
      prepCost: totalExpensesSum,
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateVehicle(editingId, newVehicle);
        alert('Το όχημα και τα έξοδα ενημερώθηκαν επιτυχώς!');
      } else {
        await addVehicle(newVehicle);
        alert('Το όχημα προστέθηκε επιτυχώς στην αποθήκη!');
      }

      setIsModalOpen(false);
      setEditingId(null);
      loadInventory();
    } catch (error) {
      console.error('Σφάλμα αποθήκευσης:', error);
      alert('Σφάλμα κατά την αποθήκευση του οχήματος.');
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (window.confirm('Είστε σίγουροι ότι θέλετε να διαγράψετε αυτό το όχημα από την αποθήκη;')) {
      const success = await deleteVehicle(id);
      if (success) {
        loadInventory();
      } else {
        alert('Σφάλμα κατά τη διαγραφή.');
      }
    }
  };

  const filteredCarsList = carsList.filter((car) =>
    car.toLowerCase().includes((newVehicle.model || '').toLowerCase())
  );

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      (v.model || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.vin || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.plateNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.supplier || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.color || '').toLowerCase().includes(searchQuery.toLowerCase());

    const vehicleStatus = v.status || 'Στην έκθεση';
    const matchesStatus = statusFilter === 'Όλα' || vehicleStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalVehicles = vehicles.length;
  const inStock = vehicles.filter((v) => (v.status || 'Στην έκθεση') === 'Στην έκθεση').length;
  const inPrep = vehicles.filter((v) => v.status === 'Σε προετοιμασία').length;
  const reserved = vehicles.filter((v) => v.status === 'Κρατημένο').length;
  const sold = vehicles.filter((v) => v.status === 'Πουλημένο').length;

  return (
    <main className="min-h-screen bg-gray-50/50 p-6 md:p-8 text-gray-900 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Διαχείριση Στόλου & P&L Εξόδων</h1>
            <p className="text-sm text-gray-500 mt-1">
              Παρακολούθηση κόστους αγοράς, εξόδων συνεργείου και τεχνικών χαρακτηριστικών
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="bg-white hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold transition border border-gray-200 shadow-sm"
            >
              ← Πίσω στη Φόρμα
            </Link>

            <Link
              href="/crm"
              className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 px-4 py-2.5 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-sm"
            >
              👥 CRM & Leads
            </Link>

            <button
              onClick={handleOpenAddModal}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-md shadow-blue-500/20 flex items-center gap-2"
            >
              <span className="text-lg">+</span> Προσθήκη Οχήματος
            </button>
          </div>
        </header>

        {/* KPIs Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Σύνολο</p>
            <p className="text-2xl font-black text-gray-800 mt-1">{totalVehicles}</p>
          </div>
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Στην Έκθεση</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{inStock}</p>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Σε Προετοιμασία</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{inPrep}</p>
          </div>
          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider">Κρατημένα</p>
            <p className="text-2xl font-black text-blue-600 mt-1">{reserved}</p>
          </div>
          <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-purple-700 uppercase tracking-wider">Πουλημένα</p>
            <p className="text-2xl font-black text-purple-600 mt-1">{sold}</p>
          </div>
        </div>

        {/* Φίλτρα & Αναζήτηση */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <input
            type="text"
            placeholder="🔍 Αναζήτηση με Μοντέλο, VIN, Πινακίδα, Προμηθευτή, Χρώμα..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-96 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            {['Όλα', 'Στην έκθεση', 'Σε προετοιμασία', 'Κρατημένο', 'Πουλημένο'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200/60'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* ΠΙΝΑΚΑΣ ΟΧΗΜΑΤΩΝ (1 ΣΤΗΛΗ ΑΝΑ ΠΕΔΙΟ ΦΟΡΜΑΣ) */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400 font-medium">Φόρτωση δεδομένων στόλου...</div>
          ) : filteredVehicles.length === 0 ? (
            <div className="p-12 text-center text-gray-400 font-medium">Δεν βρέθηκαν οχήματα με τα κριτήρια που ορίσατε.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-700 whitespace-nowrap">
                <thead className="bg-slate-50 text-[10px] uppercase text-gray-400 border-b border-gray-100 font-extrabold tracking-wider">
                  <tr>
                    <th className="py-3.5 px-3">Μοντέλο</th>
                    <th className="py-3.5 px-3">VIN</th>
                    <th className="py-3.5 px-3">Πινακίδα</th>
                    <th className="py-3.5 px-3">Έτος</th>
                    <th className="py-3.5 px-3">Χρώμα</th>
                    <th className="py-3.5 px-3">Χιλιόμετρα</th>
                    <th className="py-3.5 px-3">Καύσιμο</th>
                    <th className="py-3.5 px-3">Κυβικά (cc)</th>
                    <th className="py-3.5 px-3">Ίπποι (hp)</th>
                    <th className="py-3.5 px-3">Κιβώτιο</th>
                    <th className="py-3.5 px-3">Προμηθευτής</th>
                    <th className="py-3.5 px-3">Κατάσταση</th>
                    <th className="py-3.5 px-3 text-right">Αγορά (€)</th>
                    <th className="py-3.5 px-3 text-right">Prep (€)</th>
                    <th className="py-3.5 px-3 text-right">Συνολικό Κόστος (€)</th>
                    <th className="py-3.5 px-3 text-center">Ενέργειες</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredVehicles.map((v) => {
                    const status = v.status || 'Στην έκθεση';
                    const totalCost = (v.purchaseValue || 0) + (v.prepCost || 0);
                    return (
                      <tr key={v.id} className="hover:bg-blue-50/30 transition-colors">
                        
                        <td className="py-3.5 px-3 font-extrabold text-slate-900 text-sm">
                          {v.model}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-gray-400">
                          {v.vin || '-'}
                        </td>
                        <td className="py-3.5 px-3 font-extrabold text-gray-900">
                          {v.plateNumber || '-'}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-gray-700">
                          {v.year || '-'}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-gray-700">
                          {v.color || '-'}
                        </td>
                        <td className="py-3.5 px-3 font-bold text-slate-800">
                          {v.mileage ? `${v.mileage.toLocaleString()} km` : '-'}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-[11px]">
                            {v.fuelType}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-gray-700">
                          {v.cc ? `${v.cc} cc` : '-'}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-gray-700">
                          {v.hp ? `${v.hp} hp` : '-'}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-gray-600">
                          {v.transmission || '-'}
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-gray-700">
                          {v.supplier || '-'}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              status === 'Στην έκθεση'
                                ? 'bg-emerald-100/80 text-emerald-800'
                                : status === 'Σε προετοιμασία'
                                ? 'bg-amber-100/80 text-amber-800'
                                : status === 'Κρατημένο'
                                ? 'bg-blue-100/80 text-blue-800'
                                : 'bg-purple-100/80 text-purple-800'
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-gray-800">
                          €{v.purchaseValue ? v.purchaseValue.toLocaleString() : '0'}
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-amber-600">
                          €{v.prepCost ? v.prepCost.toLocaleString() : '0'}
                          {v.expenses && v.expenses.length > 0 && (
                            <span className="text-[9px] font-bold text-amber-800 bg-amber-50 px-1 py-0.2 rounded ml-1">
                              {v.expenses.length} εργ.
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-right font-black text-slate-900 text-xs">
                          €{totalCost.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center space-x-1.5">
                          <button
                            onClick={() => handleOpenEditModal(v)}
                            className="text-blue-600 hover:text-blue-800 text-[11px] font-bold px-2 py-1 bg-blue-50 hover:bg-blue-100 rounded transition"
                          >
                            Επεξεργασία
                          </button>
                          <button
                            onClick={() => handleDelete(v.id)}
                            className="text-red-600 hover:text-red-800 text-[11px] font-bold px-2 py-1 bg-red-50 hover:bg-red-100 rounded transition"
                          >
                            Διαγραφή
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Modal / Φόρμα Προσθήκης ή Επεξεργασίας Οχήματος */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-6 z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-100 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-20">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  {editingId ? 'Επεξεργασία Οχήματος & Εξόδων' : 'Προσθήκη Νέου Οχήματος στον Στόλο'}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Συμπληρώστε τα στοιχεία και τα έξοδα προετοιμασίας του οχήματος
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 font-bold transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-8 space-y-6 overflow-y-auto flex-1">
              
              <div className="bg-gray-50/70 p-5 rounded-2xl border border-gray-100 space-y-4">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                  🚘 Βασικά Στοιχεία & Αναγνωριστικά
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative md:col-span-1" ref={dropdownRef}>
                    <label className="text-xs font-bold text-gray-600">Μοντέλο Αυτοκινήτου *</label>
                    <input
                      type="text"
                      required
                      placeholder="π.χ. BMW 320i..."
                      value={newVehicle.model}
                      onFocus={() => setIsModelDropdownOpen(true)}
                      onChange={(e) => {
                        setNewVehicle({ ...newVehicle, model: e.target.value });
                        setIsModelDropdownOpen(true);
                      }}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                    {isModelDropdownOpen && filteredCarsList.length > 0 && (
                      <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                        {filteredCarsList.map((car, idx) => (
                          <li
                            key={idx}
                            onClick={() => {
                              setNewVehicle({ ...newVehicle, model: car });
                              setIsModelDropdownOpen(false);
                            }}
                            className="px-4 py-2.5 text-sm hover:bg-blue-50 hover:text-blue-600 cursor-pointer font-medium border-b border-gray-50 last:border-none transition"
                          >
                            {car}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600">Αριθμός Πλαισίου (VIN)</label>
                    <input
                      type="text"
                      placeholder="WBA..."
                      value={newVehicle.vin}
                      onChange={(e) => setNewVehicle({ ...newVehicle, vin: e.target.value })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-mono text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600">Αριθμός Πινακίδας</label>
                    <input
                      type="text"
                      placeholder="XYZ-1234"
                      value={newVehicle.plateNumber}
                      onChange={(e) => setNewVehicle({ ...newVehicle, plateNumber: e.target.value })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gray-50/70 p-5 rounded-2xl border border-gray-100 space-y-4">
                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                  ⚙️ Τεχνικές Προδιαγραφές
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-600">Έτος 1ης Άδειας</label>
                    <input
                      type="number"
                      placeholder="2021"
                      value={newVehicle.year || ''}
                      onChange={(e) => setNewVehicle({ ...newVehicle, year: Number(e.target.value) })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Κυβικά (cc)</label>
                    <input
                      type="number"
                      placeholder="1500"
                      value={newVehicle.cc || ''}
                      onChange={(e) => setNewVehicle({ ...newVehicle, cc: Number(e.target.value) })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Ίπποι (hp)</label>
                    <input
                      type="number"
                      placeholder="136"
                      value={newVehicle.hp || ''}
                      onChange={(e) => setNewVehicle({ ...newVehicle, hp: Number(e.target.value) })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Χρώμα</label>
                    <input
                      type="text"
                      placeholder="Μαύρο"
                      value={newVehicle.color}
                      onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1">
                  <div>
                    <label className="text-xs font-bold text-gray-600">Χιλιόμετρα</label>
                    <input
                      type="number"
                      placeholder="45000"
                      value={newVehicle.mileage || ''}
                      onChange={(e) => setNewVehicle({ ...newVehicle, mileage: Number(e.target.value) })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Καύσιμο</label>
                    <select
                      value={newVehicle.fuelType}
                      onChange={(e) => setNewVehicle({ ...newVehicle, fuelType: e.target.value as any })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    >
                      <option value="Βενζίνη">Βενζίνη</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Electric">Electric</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Κιβώτιο</label>
                    <select
                      value={newVehicle.transmission}
                      onChange={(e) => setNewVehicle({ ...newVehicle, transmission: e.target.value as any })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    >
                      <option value="Χειροκίνητο">Χειροκίνητο</option>
                      <option value="Αυτόματο">Αυτόματο</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Κατάσταση Στόλου</label>
                    <select
                      value={newVehicle.status}
                      onChange={(e) => setNewVehicle({ ...newVehicle, status: e.target.value as any })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-amber-700 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    >
                      <option value="Σε προετοιμασία">Σε προετοιμασία</option>
                      <option value="Στην έκθεση">Στην έκθεση</option>
                      <option value="Κρατημένο">Κρατημένο</option>
                      <option value="Πουλημένο">Πουλημένο</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/40 p-5 rounded-2xl border border-blue-100/80 space-y-4">
                <div className="flex justify-between items-center border-b border-blue-100 pb-3">
                  <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                    🛠️ Οικονομική Διαχείριση & Έξοδα Συνεργείου (Prep)
                  </h3>
                  <div className="text-right">
                    <span className="text-xs text-gray-500">Συνολικό Prep Cost: </span>
                    <span className="text-sm font-extrabold text-amber-600">€{newVehicle.prepCost || 0}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-600">Προμηθευτής / Πηγή Αγοράς</label>
                    <input
                      type="text"
                      placeholder="π.χ. Avis Leasing..."
                      value={newVehicle.supplier}
                      onChange={(e) => setNewVehicle({ ...newVehicle, supplier: e.target.value })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600">Τιμή Αγοράς (€)</label>
                    <input
                      type="number"
                      placeholder="10000"
                      value={newVehicle.purchaseValue || ''}
                      onChange={(e) => setNewVehicle({ ...newVehicle, purchaseValue: Number(e.target.value) })}
                      className="w-full mt-1.5 p-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    />
                  </div>
                </div>

                {newVehicle.expenses && newVehicle.expenses.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Καταγεγραμμένες Εργασίες</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {newVehicle.expenses.map((exp) => (
                        <div key={exp.id} className="flex justify-between items-center bg-white px-3.5 py-2.5 rounded-xl border border-gray-200/80 shadow-sm text-xs">
                          <span className="font-semibold text-gray-700">{exp.description}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-amber-600">€{exp.amount}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveExpense(exp.id)}
                              className="text-gray-400 hover:text-red-600 font-bold ml-1 transition"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <label className="text-xs font-bold text-gray-600">Προσθήκη Νέου Εξόδου (π.χ. Βαφή, Λάστιχα, ΚΤΕΟ)</label>
                  <div className="flex flex-col md:flex-row gap-2 mt-1.5">
                    <input
                      type="text"
                      placeholder="Περιγραφή εργασίας/ανταλλακτικού..."
                      value={newExpDesc}
                      onChange={(e) => setNewExpDesc(e.target.value)}
                      className="flex-1 p-3 bg-white border border-gray-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                    <input
                      type="number"
                      placeholder="Ποσό (€)"
                      value={newExpAmount === '' ? '' : newExpAmount}
                      onChange={(e) => setNewExpAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full md:w-32 p-3 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                    <button
                      type="button"
                      onClick={handleAddExpense}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-xs font-bold transition shadow-md shadow-blue-500/20 whitespace-nowrap"
                    >
                      + Προσθήκη
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600">Παρατηρήσεις / Σημειώσεις</label>
                <textarea
                  rows={2}
                  placeholder="π.χ. Χρειάζεται 2ο κλειδί, βιολογικός καθαρισμός..."
                  value={newVehicle.notes}
                  onChange={(e) => setNewVehicle({ ...newVehicle, notes: e.target.value })}
                  className="w-full mt-1.5 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition"
                />
              </div>

              <div className="flex justify-end items-center gap-3 pt-4 border-t border-gray-100 bg-white sticky bottom-0 z-20">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 text-sm text-gray-500 hover:text-gray-800 font-bold hover:bg-gray-100 rounded-xl transition"
                >
                  Άκυρο
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 text-sm bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl transition shadow-lg shadow-blue-500/25"
                >
                  {editingId ? 'Ενημέρωση Οχήματος' : 'Αποθήκευση στον Στόλο'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}