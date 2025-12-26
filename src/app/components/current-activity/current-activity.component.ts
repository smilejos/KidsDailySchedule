import { Component, Input, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScheduleItem } from '../../models/schedule.model';

@Component({
  selector: 'app-current-activity',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './current-activity.component.html',
  styleUrls: ['./current-activity.component.css']
})
export class CurrentActivityComponent implements OnChanges, OnDestroy {
  @Input() item: ScheduleItem | undefined;
  @Input() nextItem: ScheduleItem | undefined;

  progress = 0;
  timeRemaining = '';
  
  // Circular Progress Logic
  radius = 130;
  stroke = 12;
  normalizedRadius = this.radius - this.stroke * 2;
  circumference = this.normalizedRadius * 2 * Math.PI;
  strokeDashoffset = this.circumference;

  private timer: any;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item']) {
      this.updateProgress();
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  updateProgress(): void {
    clearInterval(this.timer);
    
    if (!this.item) {
      this.progress = 0;
      this.timeRemaining = '';
      return;
    }

    this.calculateProgress();
    this.timer = setInterval(() => this.calculateProgress(), 1000);
  }

  calculateProgress(): void {
    if (!this.item) return;

    const now = new Date();
    const [startHour, startMin] = this.item.startTime.split(':').map(Number);
    const [endHour, endMin] = this.item.endTime.split(':').map(Number);

    const startDate = new Date();
    startDate.setHours(startHour, startMin, 0);

    const endDate = new Date();
    endDate.setHours(endHour, endMin, 0);

    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsed = now.getTime() - startDate.getTime();
    const remaining = Math.max(0, totalDuration - elapsed);

    const percent = Math.min(Math.max((elapsed / totalDuration) * 100, 0), 100);
    this.progress = percent;
    this.strokeDashoffset = this.circumference - (percent / 100) * this.circumference;


    // Format remaining time
    const totalSeconds = Math.floor(remaining / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
      this.timeRemaining = `${hours}h ${mins}m`;
    } else {
      this.timeRemaining = `${mins}m ${secs}s`;
    }
  }
}