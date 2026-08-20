import { db } from './firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';

export async function getSales() {
  try {
    const salesRef = ref(db, 'sales');
    const snapshot = await get(salesRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching sales from Firebase:', error);
    return [];
  }
}

export async function saveSale(saleData: any) {
  try {
    const salesRef = ref(db, 'sales');
    const newSaleRef = push(salesRef);
    
    const newSale = {
      id: newSaleRef.key,
      date: new Date().toISOString().split('T')[0],
      ...saleData,
    };

    await set(newSaleRef, newSale);
    return newSale;
  } catch (error) {
    console.error('Error saving sale to Firebase:', error);
    throw error;
  }
}

export async function updateSale(id: string, updatedData: any) {
  try {
    const saleRef = ref(db, `sales/${id}`);
    await update(saleRef, updatedData);
    
    const snapshot = await get(saleRef);
    return { id, ...snapshot.val() };
  } catch (error) {
    console.error('Error updating sale in Firebase:', error);
    return null;
  }
}

export async function deleteSale(id: string) {
  try {
    const saleRef = ref(db, `sales/${id}`);
    await remove(saleRef);
    return true;
  } catch (error) {
    console.error('Error deleting sale from Firebase:', error);
    return false;
  }
}