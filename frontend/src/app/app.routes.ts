import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DirectoryComponent } from './pages/directory/directory.component';
import { PatientsComponent } from './pages/patients/patients.component';
import { SlotsComponent } from './pages/slots/slots.component';
import { AppointmentsComponent } from './pages/appointments/appointments.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'directory', component: DirectoryComponent },
  { path: 'patients', component: PatientsComponent },
  { path: 'slots', component: SlotsComponent },
  { path: 'appointments', component: AppointmentsComponent },
  { path: '**', redirectTo: 'dashboard' }
];
