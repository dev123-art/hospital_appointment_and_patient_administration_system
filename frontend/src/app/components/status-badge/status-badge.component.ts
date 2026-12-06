import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="badgeClass">
      <span class="badge-dot" aria-hidden="true">{{ symbol }}</span>
      <span>{{ label }}</span>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
    }
    .badge-dot { font-size: 0.72rem; }
    .badge-success { background: var(--success-soft); color: var(--success); }
    .badge-info { background: var(--info-soft); color: var(--info); }
    .badge-warning { background: var(--warning-soft); color: var(--warning); }
    .badge-danger { background: var(--danger-soft); color: var(--danger); }
    .badge-muted { background: var(--surface-muted); color: var(--text-muted); }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: string;

  get label(): string {
    if (this.status === 'true') return 'ACTIVE';
    if (this.status === 'false') return 'INACTIVE';
    return this.status;
  }

  get symbol(): string {
    switch (this.label) {
      case 'AVAILABLE':
      case 'ACTIVE':
      case 'COMPLETED':
        return '●';
      case 'SCHEDULED':
      case 'BOOKED':
        return '◆';
      case 'RESCHEDULED':
        return '↻';
      case 'CANCELLED':
      case 'BLOCKED':
      case 'INACTIVE':
        return '✕';
      default:
        return '•';
    }
  }

  get badgeClass(): string {
    switch (this.label) {
      case 'AVAILABLE':
      case 'ACTIVE':
      case 'COMPLETED':
        return 'badge badge-success';
      case 'SCHEDULED':
      case 'BOOKED':
        return 'badge badge-info';
      case 'RESCHEDULED':
        return 'badge badge-warning';
      case 'CANCELLED':
      case 'BLOCKED':
        return 'badge badge-danger';
      default:
        return 'badge badge-muted';
    }
  }
}
