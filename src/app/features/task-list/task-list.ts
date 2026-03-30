import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task';
import { Task, Urgency } from '../../core/models/task';
import { TaskModalComponent } from './components/task-modal';

@Component({
  selector: 'app-task-list',
  imports: [RouterLink, CommonModule, FormsModule, TaskModalComponent, DatePipe],
  template: `
    <div class="page-container">
      <div class="header-container">
        <a routerLink="/" class="back-link">← Inicio</a>
        <h1 class="title">Ver Tareas</h1>
      </div>

      <div class="main-container">
        <div class="list-box">
          <div class="filters">
            <div class="filter-buttons">
              <button 
                [class.active]="taskFilter() === 'pending'" 
                (click)="taskFilter.set('pending')"
              >
                Para realizar
              </button>
              <button 
                [class.active]="taskFilter() === 'completed'" 
                (click)="taskFilter.set('completed')"
              >
                Completadas
              </button>
            </div>
            
            <div class="sort-select">
              <label for="sort">Ordenar por:</label>
              <select id="sort" [ngModel]="sortBy()" (ngModelChange)="sortBy.set($event)">
                <option value="urgency">Nivel de Urgencia</option>
                <option value="date">Fecha de Creación</option>
              </select>
            </div>
          </div>

          <div class="task-list">
            @for (task of displayedTasks(); track task.id) {
              <div 
                class="task-item" 
                [class.completed]="task.completed"
                (click)="openModal(task)"
              >
                <input 
                  type="checkbox" 
                  [checked]="task.completed" 
                  (click)="$event.stopPropagation()"
                  (change)="toggleComplete(task.id)"
                />
                <span class="task-name">{{ task.name }}</span>
                <span class="urgency-badge" [attr.data-urgency]="task.urgency">
                  {{ getUrgencyLabel(task.urgency) }}
                </span>
                @if (task.deadline) {
                  <span class="deadline" [title]="'Fecha límite: ' + (task.deadline | date:'dd-MM-yyyy')">
                    📅
                  </span>
                }
              </div>
            } @empty {
              <div class="empty-message">
                No hay tareas {{ taskFilter() === 'pending' ? 'pendientes' : 'completadas' }}
              </div>
            }
          </div>
        </div>
      </div>
    </div>

    @if (selectedTask()) {
      <app-task-modal 
        [task]="selectedTask()!"
        (closed)="closeModal()"
        (updated)="onTaskUpdated()"
        (deleted)="onTaskDeleted()"
      />
    }
  `,
  styleUrl: './task-list.css'
})
export class TaskListComponent {
  private readonly taskService = inject(TaskService);

  taskFilter = signal<'pending' | 'completed'>('pending');
  sortBy = signal<'urgency' | 'date'>('urgency');
  selectedTask = signal<Task | null>(null);

  displayedTasks = computed(() => {
    const filter = this.taskFilter();
    const sort = this.sortBy();
    const tasks = filter === 'pending' 
      ? this.taskService.pendingTasks() 
      : this.taskService.completedTasks();
    
    if (sort === 'date') {
      return [...tasks].sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return this.taskService.sortByUrgency(tasks);
  });

  toggleComplete(id: string): void {
    this.taskService.toggleComplete(id);
  }

  openModal(task: Task): void {
    this.selectedTask.set(task);
  }

  closeModal(): void {
    this.selectedTask.set(null);
  }

  onTaskUpdated(): void {
    this.selectedTask.set(null);
  }

  onTaskDeleted(): void {
    this.selectedTask.set(null);
  }

  getUrgencyLabel(urgency: Urgency): string {
    const labels: Record<Urgency, string> = {
      baja: 'Baja',
      media: 'Media',
      alta: 'Alta',
      critica: 'Crítica',
    };
    return labels[urgency];
  }
}
