import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../Services/task.service';
import { TaskFormComponent } from '../task-form/task-form.component';
import { Task } from '../../Interface/task';
import { PagedResult, RequestResponse } from '../../Interface/paged-response';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SpinnerService } from '../../Services/spinner.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TaskFormComponent, FormsModule, ReactiveFormsModule],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  showForm = false;
  selectedTask: Task | null = null;
  taskForm!: FormGroup;
  loading = false;
  error: string | null = null;
  totalCount = 0;
  showTaskDetails = false;
  isEditing = false;

  filterParams = {
    title: '',
    startDate: '',
    endDate: '',
    isCompleted: undefined as boolean | undefined,
    pageNumber: 1,
    pageSize: 10
  };

  constructor(
    private taskService: TaskService,
    public spinner: SpinnerService
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getAll(this.filterParams).subscribe({
      next: (res: RequestResponse<PagedResult<Task>>) => {
        this.tasks = res.data.items;
        this.totalCount = res.data.totalCount;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load tasks';
        this.tasks = [];
      }
    });
  }
  resetFilters()
  {
    this.loadTasks();
  }

  changePage(page: number) {
    this.filterParams.pageNumber = page;
    this.loadTasks();
  }

  get totalPages() {
    return Math.ceil(this.totalCount / this.filterParams.pageSize);
  }

  openForm(task?: Task) {
    this.selectedTask = task ? { ...task } : null;
    this.taskForm = this.taskService.createTaskForm(this.selectedTask ?? undefined);
    this.showForm = true;
  }

  onFormSave(savedTask: Task) {
    if (savedTask.id && savedTask.id > 0) {
      this.taskService.update(savedTask.id, savedTask).subscribe(() => {
        this.loadTasks();
        this.showForm = false;
      });
    } else {
      this.taskService.create(savedTask).subscribe(() => {
        this.loadTasks();
        this.showForm = false;
      });
    }
  }

  onFormClose() {
    this.showForm = false;
    this.selectedTask = null;
  }

  deleteTask(id: number) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    this.taskService.delete(id).subscribe(() => this.loadTasks());
    this.closeTaskDetails();
  }

  openTaskDetails(task: Task) {
    this.selectedTask = { ...task };
    this.selectedTask.createdAt = this.selectedTask.createdAt?.split('T')[0] ?? '';
    this.selectedTask.dueDate = this.selectedTask.dueDate?.split('T')[0] ?? '';
    this.taskForm = this.taskService.createTaskForm(this.selectedTask);
    this.showTaskDetails = true;
    this.isEditing = false;
  }

  enableEdit() {
    this.isEditing = true;
  }

  saveEdit() {
    if (!this.taskForm || !this.selectedTask) return;

    this.taskForm.markAllAsTouched();
    if (this.taskForm.invalid) {
      alert('Please fill all required fields!');
      return;
    }

    const updatedTask: Task = { ...this.selectedTask, ...this.taskForm.getRawValue() };
    this.taskService.update(updatedTask.id!, updatedTask).subscribe(() => {
      this.loadTasks();
      this.isEditing = false;
      this.showTaskDetails = false;
      
    });
    this.closeTaskDetails(); 

  }

  closeTaskDetails() {
    this.showTaskDetails = false;
    this.selectedTask = null;
    this.isEditing = false;
  }
  
}
