// task.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError, timeout, catchError, finalize } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Task } from '../Interface/task';
import { PagedResult, RequestResponse } from '../Interface/paged-response';
import { SpinnerService } from './spinner.service';
import { delay } from 'rxjs/operators';


@Injectable({ providedIn: 'root' })
export class TaskService {
  private baseUrl = 'https://localhost:7195/api/Tasks';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private spinner: SpinnerService
  ) {}

  getAll(filterParams: any) {
  let params = new HttpParams()
    .set('pageNumber', filterParams.pageNumber.toString())
    .set('pageSize', filterParams.pageSize.toString());

  if (filterParams.title) params = params.set('title', filterParams.title);
  if (filterParams.startDate) params = params.set('startDate', filterParams.startDate);
  if (filterParams.endDate) params = params.set('endDate', filterParams.endDate);
  if (filterParams.isCompleted !== undefined) params = params.set('isCompleted', filterParams.isCompleted.toString());

  this.spinner.show();

  return this.http.get<RequestResponse<PagedResult<Task>>>(this.baseUrl, { params }).pipe(
    //delay(5000),
    timeout(30000), 

    catchError(err => {
      if (err.name === 'TimeoutError') alert('Request timed out. Please try again.');
      return throwError(() => err);
    }),
    finalize(() => this.spinner.hide()),

  );
}

  create(task: Partial<Task>) {
    this.spinner.show();
    return this.http.post<RequestResponse<Task>>(this.baseUrl, task).pipe(
      timeout(30000),
      catchError(err => {
        if (err.name === 'TimeoutError') alert('Request timed out. Please try again.');
        return throwError(() => err);
      }),
      finalize(() => this.spinner.hide())
    );
  }

  update(id: number, task: Partial<Task>) {
    this.spinner.show();
    return this.http.put<RequestResponse<Task>>(`${this.baseUrl}/${id}`, task).pipe(
      timeout(30000),
      catchError(err => {
        if (err.name === 'TimeoutError') alert('Request timed out. Please try again.');
        return throwError(() => err);
      }),
      finalize(() => this.spinner.hide())
    );
  }

  delete(id: number) {
    this.spinner.show();
    return this.http.delete<RequestResponse<boolean>>(`${this.baseUrl}/${id}`).pipe(
      timeout(30000),
      catchError(err => {
        if (err.name === 'TimeoutError') alert('Request timed out. Please try again.');
        return throwError(() => err);
      }),
      finalize(() => this.spinner.hide())
    );
  }

  createTaskForm(task?: Task): FormGroup {
    return this.fb.group({
      title: [task?.title || '', Validators.required],
      description: [task?.description || '', Validators.required],
      createdAt: [
        task?.createdAt ? task.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
        Validators.required
      ],
      dueDate: [
        task?.dueDate ? task.dueDate.split('T')[0] : new Date().toISOString().split('T')[0],
        Validators.required
      ],
      isCompleted: [task?.isCompleted || false]
    });
  }
}
