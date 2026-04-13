import { OCRResult } from '../types';

export const scannerService = {
  async processReceipt(imageFile: File): Promise<OCRResult> {
    // Simulate OCR processing delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    // In a real app this would call a backend OCR API.
    // Without a real backend, we return empty fields so the user 
    // fills them in manually — never show fake data.
    return {
      merchant: '',
      date: '',
      subtotal: 0,
      tax: 0,
      total: 0,
      items: [],
      confidence: 0,
      fileName: imageFile.name,
    };
  }
};
