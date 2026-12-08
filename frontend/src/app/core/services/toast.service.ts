import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'danger';

export interface Toast {
  readonly id: number;
  readonly text: string;
  readonly kind: ToastKind;
}

/** Short messages shown by the app shell. Each toast closes itself after 5 seconds. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly list = signal<readonly Toast[]>([]);
  readonly toasts = this.list.asReadonly();

  show(text: string, kind: ToastKind = 'success'): void {
    const id = this.nextId++;
    this.list.update((all) => [...all, { id, text, kind }]);
    setTimeout(() => this.close(id), 5000);
  }

  close(id: number): void {
    this.list.update((all) => all.filter((t) => t.id !== id));
  }
}