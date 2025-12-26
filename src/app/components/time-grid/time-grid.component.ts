import { Component, computed, input, Output, EventEmitter, Inject, OnDestroy } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ScheduleItem, UserProfile } from '../../models/schedule.model';

interface DragState {
  userId: string;
  item: ScheduleItem; // The original item
  action: 'move' | 'resize-start' | 'resize-end';
  startY: number;
  startMinutes: number;
  endMinutes: number;
  duration: number;
}

@Component({
  selector: 'app-time-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './time-grid.component.html',
  styleUrls: ['./time-grid.component.css']
})
export class TimeGridComponent implements OnDestroy {
  users = input.required<UserProfile[]>();
  schedules = input.required<Record<string, ScheduleItem[]>>();
  activeUserId = input<string | undefined>(undefined);
  
  @Output() scheduleUpdate = new EventEmitter<{userId: string, items: ScheduleItem[]}>();
  
  // Configuration
  pixelsPerMinute = 2; // 1 hour = 120px
  startHour = 6; // Default start 6:00 AM (will be dynamic)
  snapMinutes = 15;
  
  // State
  dragState: DragState | null = null;
  currentDragItem: ScheduleItem | null = null; // The modified item being rendered
  
  private mouseMoveListener: any;
  private mouseUpListener: any;

  constructor(@Inject(DOCUMENT) private document: Document) {}

  ngOnDestroy() {
    this.removeListeners();
  }

  // Computed
  
  // 1. Determine the time range for the grid
  timeRange = computed(() => {
    const allItems = Object.values(this.schedules()).flat();
    
    if (allItems.length === 0) {
      return { start: 8 * 60, end: 18 * 60, totalMinutes: 600 };
    }

    let min = 24 * 60;
    let max = 0;
    
    for (const item of allItems) {
      const start = this.toMinutes(item.startTime);
      const end = this.toMinutes(item.endTime);
      if (start < min) min = start;
      if (end > max) max = end;
    }
    
    // Add buffer and round to hours
    min = Math.floor(min / 60) * 60; 
    max = Math.ceil(max / 60) * 60;
    
    // Ensure we accommodate the currently dragging item if it goes out of bounds
    if (this.dragState && this.currentDragItem) {
        const dStart = this.toMinutes(this.currentDragItem.startTime);
        const dEnd = this.toMinutes(this.currentDragItem.endTime);
        if (dStart < min) min = Math.floor(dStart / 60) * 60;
        if (dEnd > max) max = Math.ceil(dEnd / 60) * 60;
    }

    return { start: min, end: max, totalMinutes: max - min };
  });

  // 2. Generate Time Markers (Lines)
  timeMarkers = computed(() => {
    const { start, end } = this.timeRange();
    const markers = [];
    for (let time = start; time <= end; time += 60) {
      markers.push({
        minutes: time,
        label: this.formatTime(time),
        top: (time - start) * this.pixelsPerMinute
      });
    }
    return markers;
  });
  
  // 3. Height of the entire grid
  gridHeight = computed(() => {
    return this.timeRange().totalMinutes * this.pixelsPerMinute;
  });

  // --- Interaction Logic ---

  onMouseDown(event: MouseEvent, userId: string, item: ScheduleItem, action: 'move' | 'resize-start' | 'resize-end') {
    // Ownership Validation: Only allow editing for the active user
    if (userId !== this.activeUserId()) return;

    event.preventDefault();
    event.stopPropagation();

    this.dragState = {
      userId,
      item: { ...item },
      action,
      startY: event.clientY,
      startMinutes: this.toMinutes(item.startTime),
      endMinutes: this.toMinutes(item.endTime),
      duration: this.toMinutes(item.endTime) - this.toMinutes(item.startTime)
    };
    
    this.currentDragItem = { ...item };

    this.addListeners();
  }

  private addListeners() {
    this.mouseMoveListener = this.onMouseMove.bind(this);
    this.mouseUpListener = this.onMouseUp.bind(this);
    this.document.addEventListener('mousemove', this.mouseMoveListener);
    this.document.addEventListener('mouseup', this.mouseUpListener);
  }

  private removeListeners() {
    if (this.mouseMoveListener) {
      this.document.removeEventListener('mousemove', this.mouseMoveListener);
      this.mouseMoveListener = null;
    }
    if (this.mouseUpListener) {
      this.document.removeEventListener('mouseup', this.mouseUpListener);
      this.mouseUpListener = null;
    }
  }

  onMouseMove(event: MouseEvent) {
    if (!this.dragState || !this.currentDragItem) return;

    const deltaPixels = event.clientY - this.dragState.startY;
    const deltaMinutes = deltaPixels / this.pixelsPerMinute;

    let newStart = this.dragState.startMinutes;
    let newEnd = this.dragState.endMinutes;

    if (this.dragState.action === 'move') {
      newStart = this.snap(this.dragState.startMinutes + deltaMinutes);
      newEnd = newStart + this.dragState.duration;
    } else if (this.dragState.action === 'resize-start') {
      newStart = this.snap(this.dragState.startMinutes + deltaMinutes);
      // Clamp: can't be after end
      if (newStart >= newEnd - 15) newStart = newEnd - 15;
    } else if (this.dragState.action === 'resize-end') {
      newEnd = this.snap(this.dragState.endMinutes + deltaMinutes);
      // Clamp: can't be before start
      if (newEnd <= newStart + 15) newEnd = newStart + 15;
    }

    // Boundary checks (00:00 to 23:59)
    if (newStart < 0) { newStart = 0; if (this.dragState.action === 'move') newEnd = this.dragState.duration; }
    if (newEnd > 24 * 60) { newEnd = 24 * 60; if (this.dragState.action === 'move') newStart = 24 * 60 - this.dragState.duration; }

    this.currentDragItem = {
      ...this.currentDragItem,
      startTime: this.minutesToTime(newStart),
      endTime: this.minutesToTime(newEnd)
    };
  }

  onMouseUp(event: MouseEvent) {
    if (!this.dragState || !this.currentDragItem) return;

    // Commit changes
    const userId = this.dragState.userId;
    const oldSchedule = this.schedules()[userId] || [];
    
    // Replace the item in the list
    const newSchedule = oldSchedule.map(i => 
      i.id === this.currentDragItem!.id ? this.currentDragItem! : i
    );

    this.scheduleUpdate.emit({ userId, items: newSchedule });

    // Cleanup
    this.dragState = null;
    this.currentDragItem = null;
    this.removeListeners();
  }

  getDisplayItem(item: ScheduleItem): ScheduleItem {
    if (this.currentDragItem && this.currentDragItem.id === item.id) {
      return this.currentDragItem;
    }
    return item;
  }
  
  isDragging(item: ScheduleItem): boolean {
    return this.currentDragItem?.id === item.id;
  }

  // Helpers
  toMinutes(timeStr: string): number {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  formatTime(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 || 12;
    return `${displayH}:${m.toString().padStart(2, '0')} ${ampm}`;
  }
  
  snap(minutes: number): number {
    return Math.round(minutes / this.snapMinutes) * this.snapMinutes;
  }

  getItemStyle(item: ScheduleItem) {
    // If dragging, we might want to apply z-index or other styles via class, 
    // but position is calculated here.
    const displayItem = this.getDisplayItem(item);
    
    const startMin = this.toMinutes(displayItem.startTime);
    const endMin = this.toMinutes(displayItem.endTime);
    const duration = endMin - startMin;
    const offset = startMin - this.timeRange().start;
    
    return {
      top: `${offset * this.pixelsPerMinute}px`,
      height: `${duration * this.pixelsPerMinute}px`,
      zIndex: this.isDragging(item) ? 50 : 1
    };
  }
}
