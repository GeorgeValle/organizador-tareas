import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Task, TaskCreate, TaskUpdate, URGENCY, Urgency } from '../models/task';
import { StorageService } from '../../shared/services/storage';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly storage = inject(StorageService);
  private readonly STORAGE_KEY = 'tasks';

  private readonly _tasks = signal<Task[]>([]);
  readonly tasks = this._tasks.asReadonly();

  readonly pendingTasks = computed(() => 
    this._tasks().filter(t => !t.completed)
  );

  readonly completedTasks = computed(() => 
    this._tasks().filter(t => t.completed)
  );

  constructor() {
    this.loadFromStorage();
    
    effect(() => {
      this.storage.set(this.STORAGE_KEY, this._tasks());
    });
  }

  private loadFromStorage(): void {
    const stored = this.storage.get<Task[]>(this.STORAGE_KEY);
    if (stored) {
      this._tasks.set(stored);
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  createTask(data: TaskCreate): Task {
    const newTask: Task = {
      id: this.generateId(),
      ...data,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    
    this._tasks.update(tasks => [...tasks, newTask]);
    return newTask;
  }

  updateTask(id: string, data: TaskUpdate): void {
    this._tasks.update(tasks =>
      tasks.map(t => t.id === id ? { ...t, ...data } : t)
    );
  }

  deleteTask(id: string): void {
    this._tasks.update(tasks => tasks.filter(t => t.id !== id));
  }

  toggleComplete(id: string): void {
    this._tasks.update(tasks =>
      tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    );
  }

  sortByUrgency(tasks: Task[]): Task[] {
    const urgencyOrder: Record<Urgency, number> = {
      [URGENCY.CRITICA]: 0,
      [URGENCY.ALTA]: 1,
      [URGENCY.MEDIA]: 2,
      [URGENCY.BAJA]: 3,
    };

    return [...tasks].sort((a, b) => 
      urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
    );
  }

  getTaskById(id: string): Task | undefined {
    return this._tasks().find(t => t.id === id);
  }
}
