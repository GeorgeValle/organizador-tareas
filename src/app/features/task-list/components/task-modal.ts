import { Component, input, output, signal, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/components/modal';
import { Task, Urgency } from '../../../core/models/task';
import { TaskService } from '../../../core/services/task';

@Component({
  selector: 'app-task-modal',
  imports: [CommonModule, FormsModule, ModalComponent, DatePipe],
  template: `
    <app-modal (closed)="closed.emit()">
      @switch (mode()) {
        @case ('view') {
          <div class="modal-view">
            <h2>{{ task().name }}</h2>
            <div class="modal-body">
              <div class="detail-row">
                <strong>Detalle:</strong>
                <p>{{ task().detail || 'Sin descripción' }}</p>
              </div>
              <div class="detail-row">
                <strong>Urgencia:</strong>
                <span class="urgency-badge" [attr.data-urgency]="task().urgency">
                  {{ getUrgencyLabel(task().urgency) }}
                </span>
              </div>
              @if (task().deadline) {
                <div class="detail-row">
                  <strong>Fecha límite:</strong>
                  <span>{{ task().deadline | date:'dd-MM-yyyy' }}</span>
                </div>
              }
              <div class="detail-row">
                <strong>Estado:</strong>
                <span>{{ task().completed ? 'Completada' : 'Pendiente' }}</span>
              </div>
            </div>
            <div class="modal-actions">
              <button class="btn-edit" (click)="mode.set('edit')">Modificar</button>
              <button class="btn-delete" (click)="mode.set('delete')">Eliminar</button>
            </div>
          </div>
        }
        @case ('edit') {
          <div class="modal-edit">
            <h2>Modificar Tarea</h2>
            <form (ngSubmit)="saveTask()">
              <div class="modal-body">
                <div class="form-group">
                  <label for="edit-name">Nombre</label>
                  <input id="edit-name" type="text" [(ngModel)]="editName" name="name" required />
                </div>
                <div class="form-group">
                  <label for="edit-detail">Detalle</label>
                  <textarea id="edit-detail" [(ngModel)]="editDetail" name="detail" rows="3"></textarea>
                </div>
                <div class="form-group">
                  <label for="edit-urgency">Urgencia</label>
                  <select id="edit-urgency" [(ngModel)]="editUrgency" name="urgency">
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                    <option value="critica">Crítica</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="edit-deadline">Fecha límite</label>
                  <input id="edit-deadline" type="date" [(ngModel)]="editDeadline" name="deadline" />
                </div>
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-cancel" (click)="mode.set('view')">Cancelar</button>
                <button type="submit" class="btn-confirm">Confirmar</button>
              </div>
            </form>
          </div>
        }
        @case ('delete') {
          <div class="modal-delete">
            <h2>Confirmar Eliminación</h2>
            <p>¿Estás seguro de que deseas eliminar la tarea "<strong>{{ task().name }}</strong>"?</p>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="mode.set('view')">Cancelar</button>
              <button class="btn-delete-confirm" (click)="deleteTask()">Eliminar</button>
            </div>
          </div>
        }
      }
    </app-modal>
  `,
  styleUrl: './task-modal.css'
})
export class TaskModalComponent implements OnInit {
  private readonly taskService = inject(TaskService);

  readonly task = input.required<Task>();
  readonly closed = output<void>();
  readonly updated = output<void>();
  readonly deleted = output<void>();

  mode = signal<'view' | 'edit' | 'delete'>('view');

  editName = '';
  editDetail = '';
  editUrgency: Urgency = 'media';
  editDeadline = '';

  ngOnInit(): void {
    const t = this.task();
    this.editName = t.name;
    this.editDetail = t.detail;
    this.editUrgency = t.urgency;
    this.editDeadline = t.deadline || '';
  }

  saveTask(): void {
    this.taskService.updateTask(this.task().id, {
      name: this.editName,
      detail: this.editDetail,
      urgency: this.editUrgency,
      deadline: this.editDeadline || undefined,
    });
    this.updated.emit();
  }

  deleteTask(): void {
    this.taskService.deleteTask(this.task().id);
    this.deleted.emit();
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
