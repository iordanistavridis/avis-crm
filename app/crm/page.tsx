'use client';

import { useState, useEffect } from 'react';
import { getLeads, addLead, updateLead, deleteLead, getVehicles } from '../../lib/db';
import { Lead } from '../../lib/db';
import { Vehicle } from '../../types/vehicle';
import Link from 'next/link';

export default function CRMPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialFormState: Omit<Lead, 'id' | 'createdAt'> = {
    customerName: '',
    phone: '',
    email: '',
    interestedVehicle: '',
    status: 'Νέο Lead',
    budget: undefined,
    notes: '',
  };

  const [newLead, setNewLead] = useState(initialFormState);

  const loadData = async () => {
    try {
      setLoading(true);
      const leadsData = await getLeads();
      const vehiclesData = await getVehicles();
      setLeads(leadsData);
      setVehicles(vehiclesData);
    } catch (error) {
      console.error('Σφάλμα φόρτωσης CRM:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setNewLead(initialFormState);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (lead: Lead) => {
    setEditingId(lead.id || null);
    setNewLead({
      customerName: lead.customerName,
      phone: lead.phone,
      email: lead.email || '',
      interestedVehicle: lead.interestedVehicle,
      status: lead.status,
      budget: lead.budget,
      notes: lead.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateLead(editingId, newLead);
        alert('Το lead ενημερώθηκε επιτυχώς!');
      } else {
        await addLead(newLead);
        alert('Το νέο lead καταχωρήθηκε επιτυχώς!');
      }
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      console.error('Σφάλμα αποθήκευσης:', error);
      alert('Σφάλμα κατά την αποθήκευση.');
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (window.confirm('Είστε σίγουροι ότι θέλετε να διαγράψετε αυτόν τον πελάτη από το CRM;')) {
      const success = await deleteLead(id);
      if (success) loadData();
    }
  };

  const statuses: Lead['status'][] = [
    'Νέο Lead',
    'Test Drive',
    'Διαπραγμάτευση',
    'Κρατημένο',
    'Ολοκληρωμένη Πώληση',
    'Χαμένη Ευκαιρία',
  ];

  const filteredLeads = leads.filter(
    (l) =>
      l.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.phone.includes(searchQuery) ||
      l.interestedVehicle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-50/50 p-6 md:p-8 text-gray-900 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">CRM Pipeline & Διαχείριση Leads</h1>
            <p className="text-sm text-gray-500 mt-1">
              Παρακολούθηση ενδιαφερόμενων πελατών, σταδίων πώλησης και ραντεβού
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/inventory"
              className="bg-white hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold transition border border-gray-200 shadow-sm"
            >
              📦 Πίσω στην Αποθήκη
            </Link>
            <button
              onClick={handleOpenAddModal}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-md shadow-blue-500/20 flex items-center gap-2"
            >
              <span className="text-lg">+</span> Προσθήκη Lead
            </button>
          </div>
        </header>

        {/* Αναζήτηση */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <input
            type="text"
            placeholder="🔍 Αναζήτηση με Όνομα, Τηλέφωνο, Ενδιαφέρον..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-96 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <div className="text-xs font-bold text-gray-400">
            Σύνολο Leads: {filteredLeads.length}
          </div>
        </div>

        {/* Πίνακας CRM */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400 font-medium">Φόρτωση δεδομένων CRM...</div>
          ) : filteredLeads.length === 0 ? (
            <div className="p-12 text-center text-gray-400 font-medium">Δεν βρέθηκαν καταχωρημένα leads.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-700 whitespace-nowrap">
                <thead className="bg-slate-50 text-[11px] uppercase text-gray-400 border-b border-gray-100 font-extrabold tracking-wider">
                  <tr>
                    <th className="py-4 px-4">Ονοματεπώνυμο</th>
                    <th className="py-4 px-4">Τηλέφωνο / Email</th>
                    <th className="py-4 px-4">Ενδιαφέρον Όχημα</th>
                    <th className="py-4 px-4">Budget (€)</th>
                    <th className="py-4 px-4">Στάδιο Pipeline</th>
                    <th className="py-4 px-4">Σημειώσεις</th>
                    <th className="py-4 px-4 text-center">Ενέργειες</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">
                        {lead.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-bold text-gray-900">{lead.phone}</div>
                        <div className="text-gray-400 font-normal">{lead.email || '-'}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-blue-600">
                        {lead.interestedVehicle || '-'}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-gray-800">
                        {lead.budget ? `€${lead.budget.toLocaleString()}` : '-'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                            lead.status === 'Νέο Lead'
                              ? 'bg-blue-100 text-blue-800'
                              : lead.status === 'Test Drive'
                              ? 'bg-purple-100 text-purple-800'
                              : lead.status === 'Διαπραγμάτευση'
                              ? 'bg-amber-100 text-amber-800'
                              : lead.status === 'Κρατημένο'
                              ? 'bg-indigo-100 text-indigo-800'
                              : lead.status === 'Ολοκληρωμένη Πώληση'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-500 max-w-xs truncate">
                        {lead.notes || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-center space-x-2">
                        {/* Κουμπί Δημιουργίας Συμφωνητικού */}
                        <Link
                          href={`/contract?buyerName=${encodeURIComponent(lead.customerName)}&phone=${encodeURIComponent(lead.phone)}&email=${encodeURIComponent(lead.email || '')}&model=${encodeURIComponent(lead.interestedVehicle)}&price=${lead.budget || ''}`}
                          target="_blank"
                          className="text-purple-700 hover:text-purple-900 text-xs font-bold px-3 py-1.5 bg-purple-50 hover:bg-purple-100 rounded-xl transition inline-block"
                        >
                          📄 Συμφωνητικό
                        </Link>

                        <button
                          onClick={() => handleOpenEditModal(lead)}
                          className="text-blue-600 hover:text-blue-800 text-xs font-bold px-3 py-1.5 bg-blue-50 hover:bg-blue-100 rounded-xl transition"
                        >
                          Επεξεργασία
                        </button>
                        <button
                          onClick={() => handleDelete(lead.id)}
                          className="text-red-600 hover:text-red-800 text-xs font-bold px-3 py-1.5 bg-red-50 hover:bg-red-100 rounded-xl transition"
                        >
                          Διαγραφή
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Modal Προσθήκης / Επεξεργασίας Lead */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-6 z-50">
          <div className="bg-white border border-gray-100 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
              <h2 className="text-lg font-black text-slate-900">
                {editingId ? 'Επεξεργασία Lead' : 'Νέος Ενδιαφερόμενος Πελάτης'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh]">
              <div>
                <label className="text-xs font-bold text-gray-600">Ονοματεπώνυμο Πελάτη *</label>
                <input
                  type="text"
                  required
                  placeholder="π.χ. Γιάννης Παπαδόπουλος"
                  value={newLead.customerName}
                  onChange={(e) => setNewLead({ ...newLead, customerName: e.target.value })}
                  className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600">Τηλέφωνο *</label>
                  <input
                    type="text"
                    required
                    placeholder="6912345678"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Email</label>
                  <input
                    type="email"
                    placeholder="example@gmail.com"
                    value={newLead.email}
                    onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                    className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600">Ενδιαφέρεται για Όχημα</label>
                  <select
                    value={newLead.interestedVehicle}
                    onChange={(e) => setNewLead({ ...newLead, interestedVehicle: e.target.value })}
                    className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">-- Επιλέξτε από Στόλο --</option>
                    {vehicles.map((v, i) => (
                      <option key={i} value={v.model}>
                        {v.model} ({v.plateNumber || v.vin || 'Χωρίς πινακίδα'})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Στάδιο Pipeline</label>
                  <select
                    value={newLead.status}
                    onChange={(e) => setNewLead({ ...newLead, status: e.target.value as any })}
                    className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-blue-700 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600">Εκτιμώμενο Budget (€)</label>
                <input
                  type="number"
                  placeholder="15000"
                  value={newLead.budget || ''}
                  onChange={(e) => setNewLead({ ...newLead, budget: Number(e.target.value) })}
                  className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600">Σημειώσεις / Επόμενη Επικοινωνία</label>
                <textarea
                  rows={2}
                  placeholder="π.χ. Θα περάσει Σάββατο για test drive..."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm text-gray-500 hover:bg-gray-100 rounded-xl font-bold transition"
                >
                  Άκυρο
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl transition shadow-md shadow-blue-500/20"
                >
                  {editingId ? 'Ενημέρωση Lead' : 'Αποθήκευση Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}