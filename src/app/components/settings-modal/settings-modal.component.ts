import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ScheduleService } from '../../services/schedule.service';
import { UserProfile } from '../../models/schedule.model';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './settings-modal.component.html',
  styleUrls: ['./settings-modal.component.css']
})
export class SettingsModalComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  
  scheduleService = inject(ScheduleService);
  
  newName = '';
  isAdding = false;

  addUser() {
    if (!this.newName.trim()) return;
    
    const colors = [
      'bg-red-500', 'bg-orange-500', 'bg-amber-500', 
      'bg-green-500', 'bg-emerald-500', 'bg-teal-500', 
      'bg-cyan-500', 'bg-blue-500', 'bg-indigo-500', 
      'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 
      'bg-pink-500', 'bg-rose-500'
    ];
    
    const newUser: UserProfile = {
      id: crypto.randomUUID(),
      name: this.newName,
      avatar: '👤',
      color: colors[Math.floor(Math.random() * colors.length)]
    };
    
    this.scheduleService.addUser(newUser);
    this.newName = '';
    this.isAdding = false;
  }

  deleteUser(userId: string) {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      this.scheduleService.deleteUser(userId);
    }
  }
}
