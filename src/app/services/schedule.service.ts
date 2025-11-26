import { Injectable, signal, computed, effect } from '@angular/core';
import { ScheduleItem } from '../models/schedule.model';
import { DEFAULT_SCHEDULE } from '../constants';

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private scheduleKey = 'kids_schedule_angular';

  // State
  schedule = signal<ScheduleItem[]>([]);
  
  // Selectors
  currentItem = signal<ScheduleItem | undefined>(undefined);
  nextItem = signal<ScheduleItem | undefined>(undefined);

  constructor() {
    this.loadSchedule();
    
    // Persist schedule whenever it changes
    effect(() => {
      this.saveSchedule(this.schedule());
    });
    
    // Recalculate current/next item when schedule changes or every 10 seconds
    this.startScheduleCheck();
  }

  private loadSchedule() {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(this.scheduleKey);
      this.schedule.set(saved ? JSON.parse(saved) : DEFAULT_SCHEDULE);
    } else {
      this.schedule.set(DEFAULT_SCHEDULE);
    }
  }

  private saveSchedule(schedule: ScheduleItem[]) {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.scheduleKey, JSON.stringify(schedule));
    }
  }
  
  private startScheduleCheck() {
    if (typeof window !== 'undefined') {
      this.checkSchedule();
      setInterval(() => this.checkSchedule(), 10000); // Check every 10 seconds
    }
  }

  private checkSchedule() {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const getMinutes = (timeStr: string) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const foundCurrent = this.schedule().find(item => {
      const start = getMinutes(item.startTime);
      const end = getMinutes(item.endTime);
      return currentMinutes >= start && currentMinutes < end;
    });

    this.currentItem.set(foundCurrent);

    if (foundCurrent) {
      const sorted = [...this.schedule()].sort((a, b) => a.startTime.localeCompare(b.startTime));
      const currentIndex = sorted.findIndex(i => i.id === foundCurrent.id);
      this.nextItem.set(sorted[currentIndex + 1]);
    } else {
      const sorted = [...this.schedule()].sort((a, b) => a.startTime.localeCompare(b.startTime));
      const next = sorted.find(item => getMinutes(item.startTime) > currentMinutes);
      this.nextItem.set(next);
    }
  }
  
  updateSchedule(newSchedule: ScheduleItem[]) {
    this.schedule.set(newSchedule);
  }
}
