import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <button class="modal-close" (click)="closeModal()" aria-label="Cerrar">
          ✕
        </button>
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styleUrl: './modal.css'
})
export class ModalComponent {
  readonly closed = output<void>();

  closeModal(): void {
    this.closed.emit();
  }
}
