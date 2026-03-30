import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { CreateTaskComponent } from './features/create-task/create-task';
import { TaskListComponent } from './features/task-list/task-list';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'crear', component: CreateTaskComponent },
  { path: 'tareas', component: TaskListComponent },
  { path: '**', redirectTo: '' }
];
