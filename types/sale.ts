export interface Sale {
  id?: string;
  clientName: string;
  phone?: string;
  email?: string;
  interestCar?: string;
  paymentMethod: 'Μετρητά' | 'Δάνειο';
  purchasedCar: string;
  mileage?: number;
  fuelType: 'Βενζίνη' | 'Diesel' | 'Hybrid' | 'Electric';
  purchaseValue: number;
  garageNotes?: string;
  profit: number;
  garageReturn: 'Ναι' | 'Όχι';
  date: string; // <-- Ημερομηνία πώλησης (YYYY-MM-DD)
}