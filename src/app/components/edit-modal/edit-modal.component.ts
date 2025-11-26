import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScheduleItem, TAILWIND_COLORS } from '../../models/schedule.model';
import { AVAILABLE_ICONS } from '../../constants';
import { LucideAngularModule } from 'lucide-angular';
import { GeminiService } from '../../services/gemini.service';
import { CdkDragDrop, moveItemInArray, DragDropModule } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, DragDropModule],
  templateUrl: './edit-modal.component.html',
  styleUrls: ['./edit-modal.component.css']
})
export class EditModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() schedule: ScheduleItem[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() scheduleChange = new EventEmitter<ScheduleItem[]>();

  private geminiService = inject(GeminiService);

  localSchedule: ScheduleItem[] = [];
  activeTab: 'manual' | 'ai' = 'manual';
  aiPrompt = '';
  isGenerating = false;
  error: string | null = null;
  pickingIconForId: string | null = null;
  
  availableIcons = AVAILABLE_ICONS;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['schedule']) {
      this.localSchedule = JSON.parse(JSON.stringify(this.schedule));
    }
  }

  handleSave(): void {
    this.scheduleChange.emit(this.localSchedule);
    this.close.emit();
  }

  addItem(): void {
    const newItem: ScheduleItem = {
      id: crypto.randomUUID(),
      title: '',
      startTime: '08:00',
      endTime: '08:30',
      icon: '✨',
      color: TAILWIND_COLORS[Math.floor(Math.random() * TAILWIND_COLORS.length)],
    };
    this.localSchedule.push(newItem);
  }

  updateItem(id: string, field: keyof ScheduleItem, value: string): void {
    const item = this.localSchedule.find(item => item.id === id);
    if (item) {
      (item as any)[field] = value;
    }
  }

  deleteItem(id: string): void {
    this.localSchedule = this.localSchedule.filter(item => item.id !== id);
  }

  async handleAIGenerate(): Promise<void> {
    if (!this.aiPrompt.trim()) return;
    this.isGenerating = true;
    this.error = null;
    try {
      const generated = await this.geminiService.generateSchedule(this.aiPrompt);
      this.localSchedule = generated;
      this.activeTab = 'manual'; // Switch to manual to review
    } catch (e) {
      this.error = "Could not generate schedule. Please try again.";
    } finally {
      this.isGenerating = false;
    }
  }
  
  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.localSchedule, event.previousIndex, event.currentIndex);
  }
}