import { Component, Input, computed } from '@angular/core';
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
  @Input({ required: true }) schedule: ScheduleItem[] = [];
  @Input() currentId?: string;
  
  sortedSchedule = computed(() => {
    return [...this.schedule].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    );
  });
}