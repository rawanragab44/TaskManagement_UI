import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, Validators,ReactiveFormsModule } from '@angular/forms';
import { TaskService } from '../../Services/task.service';
import { Task } from '../../Interface/task';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule,ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent {
  @Input() task: any = { title: '', description: '', createdAt: '', dueDate: '', isCompleted: false };
  @Output() onClose = new EventEmitter<void>();
  @Output() onSave = new EventEmitter<any>();
  selectedTask: Task | null = null;

validationErrors: { [key: string]: string[] } = {};

 taskForm!: FormGroup;

  constructor(private fb: FormBuilder,private taskService: TaskService ) {}

   ngOnInit(): void {
    this.taskForm = this.taskService.createTaskForm(this.task ?? undefined);
  }

  saveTask() {
    this.taskForm.markAllAsTouched();

    if (this.taskForm.invalid) return;

    const savedTask: Task = { ...this.task, ...this.taskForm.getRawValue() };
    this.onSave.emit(savedTask);
  }

  close() {
    this.onClose.emit();
  }
}
