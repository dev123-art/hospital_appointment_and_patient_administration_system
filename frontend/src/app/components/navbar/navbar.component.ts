import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="topbar-inner">
        <a routerLink="/dashboard" class="brand">
          <span class="brand-mark" aria-hidden="true">+</span>
          <span>
            <strong>ClinicAdmin</strong>
            <small>Outpatient Reception &amp; Scheduling</small>
          </span>
        </a>
        <nav aria-label="Primary Navigation" class="nav-links">
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/appointments" routerLinkActive="active">Appointments &amp; Schedule</a>
          <a routerLink="/slots" routerLinkActive="active">Doctor Slots</a>
          <a routerLink="/patients" routerLinkActive="active">Patients</a>
          <a routerLink="/directory" routerLinkActive="active">Departments &amp; Doctors</a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      background: #0d3b4c;
      color: #ffffff;
      border-bottom: 3px solid var(--primary);
    }
    .topbar-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0.75rem 1.25rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      color: #ffffff;
      text-decoration: none;
    }
    .brand-mark {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: var(--primary);
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 1.35rem;
    }
    .brand strong { display: block; font-size: 1.05rem; line-height: 1.2; }
    .brand small { display: block; font-size: 0.75rem; color: #c7e0ea; }
    .nav-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    .nav-links a {
      color: #e4f0f5;
      text-decoration: none;
      padding: 0.5rem 0.8rem;
      border-radius: 7px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .nav-links a:hover {
      background: rgba(255, 255, 255, 0.12);
    }
    .nav-links a.active {
      background: var(--primary);
      color: #ffffff;
    }
  `]
})
export class NavbarComponent {}
