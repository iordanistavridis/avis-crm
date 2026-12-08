import { db } from './firebase';
import { ref, get, set, push, remove, update } from 'firebase/database';
import { Vehicle } from '../types/vehicle';

// ==========================================
// 1. INVENTORY / ΣТОΛΟΣ ΟΧΗΜΑΤΩΝ (INVENTORY NODE)
// ==========================================

export async function getVehicles(): Promise<Vehicle[]> {
  try {
    const vehiclesRef = ref(db, 'inventory');
    const snapshot = await get(vehiclesRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching vehicles from Firebase:', error);
    return [];
  }
}

export async function addVehicle(vehicleData: Omit<Vehicle, 'id'>): Promise<Vehicle> {
  try {
    const vehiclesRef = ref(db, 'inventory');
    const newVehicleRef = push(vehiclesRef);
    
    const newVehicle: Vehicle = {
      id: newVehicleRef.key as string,
      createdAt: new Date().toISOString().split('T')[0],
      ...vehicleData,
    };

    await set(newVehicleRef, newVehicle);
    return newVehicle;
  } catch (error) {
    console.error('Error saving vehicle to Firebase:', error);
    throw error;
  }
}

export async function updateVehicle(id: string, updatedData: Partial<Vehicle>): Promise<Vehicle | null> {
  try {
    const vehicleRef = ref(db, `inventory/${id}`);
    await update(vehicleRef, updatedData);
    
    const snapshot = await get(vehicleRef);
    return { id, ...snapshot.val() };
  } catch (error) {
    console.error('Error updating vehicle in Firebase:', error);
    return null;
  }
}

export async function deleteVehicle(id: string): Promise<boolean> {
  try {
    const vehicleRef = ref(db, `inventory/${id}`);
    await remove(vehicleRef);
    return true;
  } catch (error) {
    console.error('Error deleting vehicle from Firebase:', error);
    return false;
  }
}


// ==========================================
// 2. SALES / ΠΩΛΗΣΕΙΣ & CRM (SALES NODE)
// ==========================================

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


// ==========================================
// 3. CRM LEADS / ΔΙΑΧΕΙΡΙΣΗ ΠΕΛΑΤΩΝ (LEADS NODE)
// ==========================================

export interface Lead {
  id?: string;
  customerName: string;
  phone: string;
  email?: string;
  interestedVehicle: string;
  status: 'Νέο Lead' | 'Test Drive' | 'Διαπραγμάτευση' | 'Κρατημένο' | 'Ολοκληρωμένη Πώληση' | 'Χαμένη Ευκαιρία';
  budget?: number;
  notes?: string;
  createdAt?: string;
}

export async function getLeads(): Promise<Lead[]> {
  try {
    const leadsRef = ref(db, 'leads');
    const snapshot = await get(leadsRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      return Object.keys(data).map((key) => ({
        id: key,
        ...data[key],
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching leads from Firebase:', error);
    return [];
  }
}

export async function addLead(lead: Omit<Lead, 'id'>): Promise<string | null> {
  try {
    const leadsRef = ref(db, 'leads');
    const newLeadRef = push(leadsRef);
    await set(newLeadRef, {
      ...lead,
      createdAt: new Date().toISOString().split('T')[0],
    });
    return newLeadRef.key;
  } catch (error) {
    console.error('Error adding lead to Firebase:', error);
    return null;
  }
}

export async function updateLead(id: string, updatedData: Partial<Lead>): Promise<boolean> {
  try {
    const leadRef = ref(db, `leads/${id}`);
    await update(leadRef, updatedData);
    return true;
  } catch (error) {
    console.error('Error updating lead in Firebase:', error);
    return false;
  }
}

export async function deleteLead(id: string): Promise<boolean> {
  try {
    const leadRef = ref(db, `leads/${id}`);
    await remove(leadRef);
    return true;
  } catch (error) {
    console.error('Error deleting lead from Firebase:', error);
    return false;
  }
}