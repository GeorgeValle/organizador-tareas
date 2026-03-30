import { Injectable } from '@angular/core';

const PREFIX = 'organizador-tareas';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly prefix = PREFIX;

  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(`${this.prefix}:${key}`);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(`${this.prefix}:${key}`, JSON.stringify(value));
    } catch (error) {
      console.error('Storage error:', error);
    }
  }

  remove(key: string): void {
    localStorage.removeItem(`${this.prefix}:${key}`);
  }
}
