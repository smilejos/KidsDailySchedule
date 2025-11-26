import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScheduleService } from './services/schedule.service';
import { ClockComponent } from './components/clock/clock.component';
import { CurrentActivityComponent } from './components/current-activity/current-activity.component';
import { TimelineComponent } from './components/timeline/timeline.component';
import { LucideAngularModule } from 'lucide-angular';
import { EditModalComponent } from './components/edit-modal/edit-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ClockComponent,
    CurrentActivityComponent,
    TimelineComponent,
    EditModalComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  scheduleService = inject(ScheduleService);
  isEditModalOpen = false;
  
  constructor() {}
}