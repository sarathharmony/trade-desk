import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Task } from './task.entity';

@Injectable()
export class TasksService {
  private readonly tasks: Task[] = [
    {
      id: randomUUID(),
      title: 'Welcome to your ACE starter app',
      done: false,
      createdAt: new Date().toISOString(),
    },
  ];

  findAll(): Task[] {
    return this.tasks;
  }

  create(title: string): Task {
    const task: Task = {
      id: randomUUID(),
      title: title.trim(),
      done: false,
      createdAt: new Date().toISOString(),
    };
    this.tasks.unshift(task);
    return task;
  }

  remove(id: string): void {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    this.tasks.splice(index, 1);
  }
}
