export const URGENCY = {
  BAJA: 'baja',
  MEDIA: 'media',
  ALTA: 'alta',
  CRITICA: 'critica',
} as const;

export type Urgency = (typeof URGENCY)[keyof typeof URGENCY];

export interface Task {
  id: string;
  name: string;
  detail: string;
  urgency: Urgency;
  deadline?: string;
  completed: boolean;
  createdAt: string;
}

export type TaskCreate = Pick<Task, 'name' | 'detail' | 'urgency' | 'deadline'>;
export type TaskUpdate = Partial<TaskCreate> & { completed?: boolean };
