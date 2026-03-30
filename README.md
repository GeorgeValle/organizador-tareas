# Organizador de Tareas

Una aplicación web moderna para gestionar tareas personales desarrollada con Angular 19. Permite crear, listar, editar y eliminar tareas con diferentes niveles de urgencia y fechas límite.

## Tecnologías Usadas

- **Angular 19** - Framework principal con Standalone Components
- **TypeScript** - Tipado estático strict
- **Signals** - Gestión de estado reactivo 100%
- **LocalStorage** - Persistencia de datos en el navegador
- **CSS Puro** - Estilos sin librerías externas

## Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo
npm start

# Navegar a
http://localhost:4200
```

## Estructura de Carpetas

```
src/app/
├── core/
│   ├── models/         # Interfaces y tipos TypeScript
│   └── services/       # Servicios singleton (TaskService)
├── features/
│   ├── home/           # Página principal
│   ├── create-task/    # Formulario de creación
│   └── task-list/      # Listado y gestión de tareas
│       └── components/ # Componentes específicos de la feature
├── shared/
│   ├── components/     # Componentes reutilizables (Modal)
│   └── services/       # Servicios genéricos (Storage)
└── app/
    ├── routes.ts       # Configuración de rutas
    └── config.ts       # Configuración de la aplicación
```

## Características Técnicas Implementadas

### Enrutamiento Nativo

La aplicación utiliza el router nativo de Angular configurado en `app.routes.ts`:

```typescript
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'crear', component: CreateTaskComponent },
  { path: 'tareas', component: TaskListComponent },
  { path: '**', redirectTo: '' }
];
```

### Gestión de Estado con Signals

El estado de la aplicación está gestionado 100% con Signals, aprovechando la reactividad nativa de Angular:

- **signal()** - Estado mutable con notify
- **computed()** - Estado derivado automático
- **effect()** - Efectos secundarios (persistencia)

Ejemplo del TaskService:

```typescript
private readonly _tasks = signal<Task[]>([]);
readonly tasks = this._tasks.asReadonly();

readonly pendingTasks = computed(() => 
  this._tasks().filter(t => !t.completed)
);

effect(() => {
  this.storage.set(this.STORAGE_KEY, this._tasks());
});
```

### Arquitectura del Modal

El componente `task-modal.ts` implementa un patrón de máquina de estados que maneja fluidamente 3 estados internos:

1. **view** - Muestra los detalles de la tarea
2. **edit** - Formulario pre-cargado para editar
3. **delete** - Confirmación de eliminación

```typescript
mode = signal<'view' | 'edit' | 'delete'>('view');
```

Esto permite un componente reutilizable sin necesidad de múltiples modales.

### Diseño Visual Profesional

La interfaz implementa un diseño pulido y moderno utilizando CSS puro:

- **Contenedores Maquetados:** Cada página (Home, Crear Tarea, Ver Tareas) cuenta con un contenedor principal con:
  - `border-radius: 16px` para bordes redondeados modernos
  - `box-shadow` sutil para dar profundidad
  - Fondo blanco (#ffffff) para destacar sobre el fondo de la página
  - Padding generoso para respiración visual

- **Formato de Fecha Argentina:** Las fechas se muestran en formato `dd-mm-yyyy` utilizando el `DatePipe` de Angular en las plantillas:
  ```html
  {{ task.deadline | date:'dd-MM-yyyy' }}
  ```

- **Scroll Interno Inteligente:**
  - Lista de tareas: `max-height: 520px` (~10 tareas) con `overflow-y: auto`
  - Detalles del modal: `max-height: 400px` con scroll para contenido largo
  - Los filtros y títulos permanecen siempre visibles

- **Mejoras UI:**
  - Transiciones suaves en botones y elementos interactivos
  - Estados hover con elevación (`transform: translateY(-2px)`)
  - Badges de urgencia con colores distintivos
  - Tipografía mejorada con pesos y tamaños consistentes

## Registro de Errores y Soluciones

### 1. Error de sintaxis: palabra reservada `filter`

**Problema:** Al intentar usar `filter` como nombre de variable en `task-list.ts`, TypeScript lanzó errores porque `filter` es una palabra reservada de JavaScript.

**Solución:** Se renombró la variable a `taskFilter` en toda la implementación.

```typescript
// Antes (incorrecto)
filter = signal<'pending' | 'completed'>('pending');

// Después (correcto)
taskFilter = signal<'pending' | 'completed'>('pending');
```

### 2. Pérdida de reactividad con llamadas manuales

**Problema:** El componente `task-list.ts` utilizaba un método `loadTasks()` llamado manualmente en el constructor y después de cada acción. Esto rompía la reactividad nativa de las Signals y requería actualizaciones manuales constantes.

**Solución:** Se migró a un flujo reactivo puro utilizando `computed()` que depende exclusivamente de los signals del servicio:

```typescript
// Antes (incorrecto - sin reactividad)
constructor() {
  this.loadTasks();
}

private loadTasks(): void {
  const tasks = this.taskFilter() === 'pending' 
    ? this.taskService.pendingTasks() 
    : this.taskService.completedTasks();
  this.sortedTasks.set(this.sortTasks(tasks));
}

// Después (correcto - reactivo puro)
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
```

### 3. Bug del ciclo de vida de los Signal Inputs

**Problema:** En `task-modal.ts`, se intentaba leer `this.task()` dentro del constructor para inicializar los campos del formulario de edición. Los Signal Inputs no están disponibles en el constructor porque Angular aún no ha terminado de vincularlos.

**Solución:** Se implementó la interfaz `OnInit` y se movió la lógica de inicialización al método `ngOnInit()`:

```typescript
// Antes (incorrecto - error en runtime)
constructor() {
  const t = this.task(); // undefined o error
  this.editName = t.name;
}

// Después (correcto)
export class TaskModalComponent implements OnInit {
  ngOnInit(): void {
    const t = this.task();
    this.editName = t.name;
    this.editDetail = t.detail;
    this.editUrgency = t.urgency;
    this.editDeadline = t.deadline || '';
  }
}
```

## Funcionalidades

- ✅ Crear tareas con nombre, detalle, urgencia y fecha límite
- ✅ Listar tareas pendientes y completadas
- ✅ Filtrar por estado (pendientes/completadas)
- ✅ Ordenar por urgencia o fecha de creación
- ✅ Marcar tareas como completadas
- ✅ Ver detalles de una tarea
- ✅ Editar tareas existentes
- ✅ Eliminar tareas con confirmación
- ✅ Persistencia en LocalStorage
- ✅ Tooltips para fechas límite
- ✅ Diseño responsivo con CSS puro

## Licencia

MIT
