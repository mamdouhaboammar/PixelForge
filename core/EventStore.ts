/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { db } from '../services/db';
import { AppEvent } from './EventTypes';

// Helper to remove heavy data like Base64 images from logs
const sanitizePayload = (data: any): any => {
  if (!data) return data;
  if (typeof data === 'string') {
    // Truncate long strings (likely base64 or long logs)
    return data.length > 500 ? `[TRUNCATED_STRING_${data.length}_CHARS]` : data;
  }
  if (Array.isArray(data)) {
    return data.map(sanitizePayload);
  }
  if (typeof data === 'object') {
    const clean: any = {};
    for (const key in data) {
      // Aggressively filter image fields
      if (/image|base64|photo|thumbnail/i.test(key) && typeof data[key] === 'string' && data[key].length > 200) {
        clean[key] = '[IMAGE_DATA_OMITTED]';
      } else {
        clean[key] = sanitizePayload(data[key]);
      }
    }
    return clean;
  }
  return data;
};

export class EventStore {
  static async save(event: AppEvent) {
    try {
      // CRITICAL PERFORMANCE FIX: 
      // Do not store full Base64 images in the Event Log. 
      // It bloats IndexedDB and slows down write operations significantly.
      const cleanEvent = {
        ...event,
        payload: sanitizePayload(event.payload)
      };
      
      await db.events.add(cleanEvent);
    } catch (error) {
      console.warn('Failed to persist event', error);
    }
  }

  static async getRecent(limit = 100): Promise<AppEvent[]> {
    return await db.events.orderBy('timestamp').reverse().limit(limit).toArray();
  }

  static async getByType(type: string, limit = 50): Promise<AppEvent[]> {
    return await db.events.where('type').equals(type).reverse().limit(limit).toArray();
  }
  
  static async clear() {
      await db.events.clear();
  }
}