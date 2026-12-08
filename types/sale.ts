export interface Sale {
  id?: string;
  clientName: string;
  phone?: string;
  email?: string;
  interestCar?: string;
  paymentMethod: 'Μετρητά' | 'Δάνειο';
  purchasedCar: string;
  
  // Νέα πεδία διαχείρισης στόλου & κόστους
  vin?: string;                      // Αριθμός Πλαισίου (VIN)
  plateNumber?: string;              // Αριθμός Πινακίδας
  status?: 'Σε προετοιμασία' | 'Στην έκθεση' | 'Κρατημένο' | 'Πουλημένο'; // Κατάσταση οχήματος
  prepCost?: number;                 // Έξοδα προετοιμασίας / συνεργείου (service, ανταλλακτικά)
  
  mileage?: number;
  fuelType: 'Βενζίνη' | 'Diesel' | 'Hybrid' | 'Electric';
  purchaseValue: number;
  garageNotes?: string;
  profit: number;
  garageReturn: 'Ναι' | 'Όχι';
  date: string; // <-- Ημερομηνία πώλησης (YYYY-MM-DD)
}