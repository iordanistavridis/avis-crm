import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'cars.json');
    const fileData = fs.readFileSync(filePath, 'utf8');
    const cars = JSON.parse(fileData);
    
    // Μετατρέπουμε τα αντικείμενα σε καθαρά strings (π.χ. Μάρκα + Μοντέλο)
    const carNames = cars.map((c: any) => c.displayName || `${c.brand || ''} ${c.model || ''}`.trim());
    
    return NextResponse.json(carNames);
  } catch (error) {
    return NextResponse.json([], { status: 500 });
  }
}