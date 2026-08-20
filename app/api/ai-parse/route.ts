import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { text } = await request.json();

  // 1. Τηλέφωνο: αυστηρά 10ψήφιο που ξεκινάει από 69
  const phoneMatch = text.match(/\b69\d{8}\b/);
  const phone = phoneMatch ? phoneMatch[0] : '';

  // 2. Όνομα: Αναζητά explicitly μετά από λέξεις όπως "πελάτη", "τον", "την" και απορρίπτει αριθμούς
  const nameMatch = text.match(/(?:πελάτη|πελάτης|τον|την)\s+([Α-ΩΆΈΉΊΌΎΏ][α-ωάέήίόύώ]+\s+[Α-ΩΆΈΉΊΌΎΏ][α-ωάέήίόύώ]+)/u);
  const fullName = nameMatch ? nameMatch[1] : '';

  // 3. Λίστα γνωστών μοντέλων αυτοκινήτων
  const knownCars = ['i20', 'i30', 'Yaris Hybrid', 'Yaris', 'Aygo', 'Focus', 'Fiesta', 'Golf', 'T-Roc', 'Tiguan', 'CHR', 'Civic', 'Corsa', 'Astra', 'Qashqai', 'Corolla'];

  let interestCar = '';
  let purchasedCar = '';

  // 4. Έξυπνος εντοπισμός βάσει πλαισίου (Context Awareness)
  // Ενδιαφέρον: ψάχνουμε τι ακολουθεί λέξεις όπως "ενδιαφερόταν για" ή "κοιτούσε"
  const interestRegex = /(?:ενδιαφερόταν για|κοιτούσε)\s+([a-zA-Z0-9\-\s]+?)(?:\s+αλλά|\s+τελικά|,|\.|$)/ui;
  const interestResult = text.match(interestRegex);
  if (interestResult) {
    const found = knownCars.find(c => interestResult[1].toLowerCase().includes(c.toLowerCase()));
    if (found) interestCar = found;
  }

  // Αγορά: ψάχνουμε τι ακολουθεί λέξεις όπως "αγόρασε", "αγόρασε το", "κατέληξε σε"
  const purchaseRegex = /(?:αγόρασε το|αγόρασε|κατέληξε σε)\s+([a-zA-Z0-9\-\s]+?)(?:\s+με|\s+στην|,|\.|$)/ui;
  const purchaseResult = text.match(purchaseRegex);
  if (purchaseResult) {
    const found = knownCars.find(c => purchaseResult[1].toLowerCase().includes(c.toLowerCase()));
    if (found) purchasedCar = found;
  }

  // Fallback αν δεν πιάσει τα ρήματα ακριβώς, σαρώνουμε ολόκληρη τη λίστα
  if (!purchasedCar) {
    const allFound = knownCars.filter(car => new RegExp(`\\b${car}\\b`, 'i').test(text));
    if (allFound.length === 1) {
      purchasedCar = allFound[0]; // Αν υπάρχει μόνο ένα, είναι σίγουρα αυτό που αγόρασε
    } else if (allFound.length >= 2 && !interestCar) {
      // Αν υπάρχουν δύο και δεν βρέθηκε το ενδιαφέρον, βάζουμε το δεύτερο στην αγορά
      purchasedCar = allFound[1];
    }
  }

  // 5. Κέρδος
  const profitMatch = text.match(/κέρδος[^\d]*(\d+)/ui);
  const profit = profitMatch ? parseInt(profitMatch[1]) : 0;

  // 6. Αξία Αγοράς
  const valueMatch = text.match(/(?:αξία αγοράς|αξία)[^\d]*(\d+)/ui);
  const purchaseValue = valueMatch ? parseInt(valueMatch[1]) : 0;

  // 7. Τρόπος Πληρωμής & Συνεργείο
  const paymentMethod = /δάνειο/i.test(text) ? 'Δάνειο' : 'Μετρητά';
  const garageReturn = /επιστροφή συνεργείου:\s*ναι|επιστροφή συνεργείο:\s*ναι/i.test(text) ? 'Ναι' : 'Όχι';

  const parsedData = {
    fullName,
    phone,
    interestCar,
    purchasedCar,
    paymentMethod,
    purchaseValue: isNaN(purchaseValue) ? 0 : purchaseValue,
    profit: isNaN(profit) ? 0 : profit,
    garageReturn,
  };

  return NextResponse.json(parsedData);
}