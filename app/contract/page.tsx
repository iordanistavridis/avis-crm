'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';

function ContractContent() {
  const searchParams = useSearchParams();

  const buyerName = searchParams.get('buyerName') || '...................................................';
  const phone = searchParams.get('phone') || '........................';
  const email = searchParams.get('email') || '........................';
  const model = searchParams.get('model') || '...................................................';
  const vin = searchParams.get('vin') || '........................';
  const plateNumber = searchParams.get('plateNumber') || '........................';
  const year = searchParams.get('year') || '................';
  const price = searchParams.get('price') || '................';
  const currentDate = new Date().toLocaleDateString('el-GR');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 flex flex-col items-center">
      {/* Κουμπιά Ενεργειών (Δεν εμφανίζονται στην εκτύπωση) */}
      <div className="w-full max-w-3xl mb-6 flex justify-between items-center print:hidden">
        <Link
          href="/crm"
          className="bg-white text-gray-700 px-4 py-2 rounded-xl text-sm font-bold shadow-sm border border-gray-200 hover:bg-gray-50 transition"
        >
          ← Πίσω στο CRM
        </Link>
        <button
          onClick={handlePrint}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-extrabold shadow-md shadow-blue-500/20 transition flex items-center gap-2"
        >
          🖨️ Εκτύπωση / Αποθήκευση ως PDF
        </button>
      </div>

      {/* Έγγραφο Συμφωνητικού (A4 Style) */}
      <div className="w-full max-w-3xl bg-white p-8 md:p-12 shadow-xl rounded-2xl border border-gray-200 text-gray-900 print:shadow-none print:border-none print:p-0 print:m-0 font-serif leading-relaxed">
        
        {/* Κεφαλίδα */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight font-sans">AVIS SALES CRM</h1>
            <p className="text-xs text-gray-500 font-sans mt-0.5">Εμπορία & Διαχείριση Μεταχειρισμένων Οχημάτων</p>
          </div>
          <div className="text-right text-xs text-gray-600 font-sans">
            <p><strong>Ημερομηνία:</strong> {currentDate}</p>
            <p><strong>Αρ. Εγγράφου:</strong> AVS-{Math.floor(100000 + Math.random() * 900000)}</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-center uppercase tracking-wide mb-8 font-sans text-slate-900 underline underline-offset-8">
          Ιδιωτικο Συμφωνητικο Αγοραπωλησιας Οχηματος
        </h2>

        {/* Συμβαλλόμενα Μέρη */}
        <div className="space-y-4 text-sm">
          <p>
            Σήμερα, την <strong>{currentDate}</strong>, οι κάτωθι υπογεγραμμένοι:
          </p>
          
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 font-sans text-xs space-y-1">
            <p className="font-bold text-slate-800 uppercase">1. Ο ΠΩΛΗΤΗΣ:</p>
            <p><strong>Εταιρεία / Κατάστημα:</strong> Avis Sales CRM - Εμπορία Οχημάτων</p>
            <p><strong>Διεύθυνση:</strong> Λεωφόρος Ποσειδώνος 10, Παλαιό Φάληρο</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 font-sans text-xs space-y-1">
            <p className="font-bold text-slate-800 uppercase">2. Ο ΑΓΟΡΑΣΤΗΣ:</p>
            <p><strong>Ονοματεπώνυμο:</strong> <span className="font-semibold text-slate-900">{buyerName}</span></p>
            <p><strong>Τηλέφωνο Επικοινωνίας:</strong> <span className="font-semibold text-slate-900">{phone}</span></p>
            <p><strong>Email:</strong> <span className="font-semibold text-slate-900">{email}</span></p>
          </div>
        </div>

        {/* Στοιχεία Οχήματος */}
        <div className="my-6">
          <h3 className="text-sm font-bold font-sans uppercase text-slate-800 mb-3">Στοιχεία Πωλούμενου Οχήματος:</h3>
          <table className="w-full text-xs font-sans border-collapse border border-gray-300">
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="p-2.5 bg-gray-100 font-bold w-1/3">Μοντέλο / Τύπος:</td>
                <td className="p-2.5 font-semibold text-slate-900">{model}</td>
              </tr>
              <tr className="border-b border-gray-200">
                <td className="p-2.5 bg-gray-100 font-bold">Αριθμός Πλαισίου (VIN):</td>
                <td className="p-2.5 font-mono">{vin}</td>
              </tr>
              <tr className="border-b border-gray-200">
                <td className="p-2.5 bg-gray-100 font-bold">Αριθμός Πινακίδας:</td>
                <td className="p-2.5 font-bold">{plateNumber}</td>
              </tr>
              <tr className="border-b border-gray-200">
                <td className="p-2.5 bg-gray-100 font-bold">Έτος 1ης Άδειας:</td>
                <td className="p-2.5">{year}</td>
              </tr>
              <tr className="bg-blue-50/50">
                <td className="p-2.5 font-bold text-blue-900">Συμφωνηθείσα Τιμή Πώλησης:</td>
                <td className="p-2.5 font-black text-blue-900 text-sm">
                  {price !== '................' ? `€${Number(price).toLocaleString()}` : '................ €'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Όροι Συμφωνητικού */}
        <div className="space-y-3 text-xs text-gray-700 leading-relaxed text-justify mb-12">
          <p>
            <strong>Όροι & Συμφωνίες:</strong>
          </p>
          <ol className="list-decimal pl-4 space-y-1.5">
            <li>Ο πωλητής δηλώνει υπεύθυνα ότι το ανωτέρω όχημα είναι της πλήρους κυριότητάς του, ελεύθερο από κάθε βάρος, χρέος ή κατάσχεση.</li>
            <li>Ο αγοραστής δηλώνει ότι εξέτασε το όχημα, το βρήκε της πλήρους αρεσκείας του και το παραλαμβάνει στην κατάσταση στην οποία βρίσκεται.</li>
            <li>Τα έξοδα μεταβίβασης, τελών κυκλοφορίας και λοιπών παραβόλων επιβαρύνουν τον αγοραστή, εκτός αν έχει συμφωνηθεί διαφορετικά.</li>
          </ol>
        </div>

        {/* Υπογραφές */}
        <div className="pt-8 border-t border-gray-200 grid grid-cols-2 gap-8 text-center text-xs font-sans">
          <div>
            <p className="font-bold text-slate-800 uppercase mb-12">Ο ΠΩΛΗΤΗΣ</p>
            <p className="text-gray-400">(Υπογραφή & Σφραγίδα)</p>
          </div>
          <div>
            <p className="font-bold text-slate-800 uppercase mb-12">Ο ΑΓΟΡΑΣΤΗΣ</p>
            <p className="text-gray-400">(Υπογραφή)</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function ContractPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Φόρτωση εγγράφου...</div>}>
      <ContractContent />
    </Suspense>
  );
}