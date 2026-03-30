import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task';
import { URGENCY } from '../../core/models/task';

@Component({
  selector: 'app-create-task',
  imports: [RouterLink, FormsModule],
  template: `
    <div class="page-container">
      <a routerLink="/" class="back-link">← Inicio</a>
      <h1 class="title">Crear Tarea</h1>
      
      <div class="form-box">
        <form (ngSubmit)="createTask()">
          <div class="form-group">
            <label for="name">Nombre</label>
            <input 
              id="name" 
              type="text" 
              [(ngModel)]="name" 
              name="name" 
              required 
              placeholder="Nombre de la tarea"
            />
          </div>

          <div class="form-group">
            <label for="detail">Detalle</label>
            <textarea 
              id="detail" 
              [(ngModel)]="detail" 
              name="detail" 
              rows="4" 
              placeholder="Descripción de la tarea"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="urgency">Urgencia</label>
            <select id="urgency" [(ngModel)]="urgency" name="urgency" required>
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
              <option value="critica">Crítica</option>
            </select>
          </div>

          <div class="form-group">
            <label for="deadline">Fecha límite (opcional)</label>
            <input 
              id="deadline" 
              type="date" 
              [(ngModel)]="deadline" 
              name="deadline"
            />
          </div>

          <button type="submit" class="submit-btn">Crear Tarea</button>
        </form>
      </div>

      @if (successMessage()) {
        <div class="success-message">{{ successMessage() }}</div>
      }
    </div>
  `,
  styleUrl: './create-task.css'
})
export class CreateTaskComponent {
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);

  name = '';
  detail = '';
  urgency: 'baja' | 'media' | 'alta' | 'critica' = 'media';
  deadline = '';

  successMessage = signal('');

  createTask(): void {
    if (!this.name.trim()) return;

    this.taskService.createTask({
      name: this.name,
      detail: this.detail,
      urgency: this.urgency,
      deadline: this.deadline || undefined,
    });

    this.successMessage.set('¡Tarea creada exitosamente!');
    
    setTimeout(() => {
      this.router.navigate(['/tareas']);
    }, 1500);
  }
}
