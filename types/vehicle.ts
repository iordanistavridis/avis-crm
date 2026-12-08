export interface VehicleExpense {
  id: string;
  description: string;
  amount: number;
}

export interface Vehicle {
  id?: string;
  createdAt?: string; // Ημερομηνία εισαγωγής στον στόλο (YYYY-MM-DD)
  model: string;
  vin?: string;
  plateNumber?: string;
  year?: number;
  cc?: number;
  hp?: number;
  color?: string;
  transmission?: 'Χειροκίνητο' | 'Αυτόματο';
  supplier?: string;
  notes?: string;
  mileage?: number;
  fuelType: 'Βενζίνη' | 'Diesel' | 'Hybrid' | 'Electric';
  status: 'Σε προετοιμασία' | 'Στην έκθεση' | 'Κρατημένο' | 'Πουλημένο';
  purchaseValue: number;
  prepCost: number;
  expenses?: VehicleExpense[];
}