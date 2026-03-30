import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <div class="page-container">
      <h1 class="title">Organizador de Tareas</h1>
      <div class="button-box">
        <a routerLink="/crear" class="btn">Crear Tarea</a>
        <a routerLink="/tareas" class="btn">Ver Tareas</a>
      </div>
    </div>
  `,
  styleUrl: './home.css'
})
export class HomeComponent {}
