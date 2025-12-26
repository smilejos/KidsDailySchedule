import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScheduleItem } from '../../models/schedule.model';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.css']
})
export class TimelineComponent {
  schedule = input.required<ScheduleItem[]>();
  currentId = input<string | undefined>(undefined);
  
  sortedSchedule = computed(() => {
    const s = this.schedule();
    if (!s) return [];
    return [...s].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    );
  });
}