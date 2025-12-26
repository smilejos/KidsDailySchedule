import { Injectable, signal, computed, effect, WritableSignal } from '@angular/core';
import { ScheduleItem, UserProfile } from '../models/schedule.model';
import { DEFAULT_SCHEDULE, DEFAULT_USER } from '../constants';

interface AppState {
  users: UserProfile[];
  schedules: Record<string, ScheduleItem[]>; // userId -> ScheduleItem[]
  activeUserId: string;
}

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  private legacyKey = 'kids_schedule_angular';
  private storageKey = 'kids_schedule_v2';

  // State
  private state = signal<AppState>({
    users: [DEFAULT_USER],
    schedules: { [DEFAULT_USER.id]: DEFAULT_SCHEDULE },
    activeUserId: DEFAULT_USER.id
  });

  // Selectors
  users = computed(() => this.state().users);
  activeUserId = computed(() => this.state().activeUserId);
  
  activeUser = computed(() => 
    this.state().users.find(u => u.id === this.state().activeUserId) || this.state().users[0]
  );

  activeSchedule = computed(() => 
    this.state().schedules[this.activeUserId()] || []
  );

  allSchedules = computed(() => this.state().schedules);

  // Helper to get schedule for any user
  getScheduleForUser(userId: string): ScheduleItem[] {
    return this.state().schedules[userId] || [];
  }

  // Calculated based on Active User
  currentItem = signal<ScheduleItem | undefined>(undefined);
  nextItem = signal<ScheduleItem | undefined>(undefined);

  constructor() {
    this.loadState();
    
    // Persist state whenever it changes
    effect(() => {
      this.saveState(this.state());
    });
    
    // Recalculate current/next item when active schedule changes or every 10 seconds
    effect(() => {
        // We depend on activeSchedule here so it re-runs when it changes
        this.activeSchedule();
        this.checkSchedule();
    }, { allowSignalWrites: true });

    this.startScheduleCheck();
  }

  private loadState() {
    if (typeof window === 'undefined' || !window.localStorage) return;

    const savedV2 = localStorage.getItem(this.storageKey);
    if (savedV2) {
      try {
        const parsed = JSON.parse(savedV2);
        // Ensure minimal validity
        if (parsed.users && parsed.users.length > 0 && parsed.schedules) {
          this.state.set(parsed);
          return;
        }
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }

    // Fallback or Migration
    const legacySaved = localStorage.getItem(this.legacyKey);
    if (legacySaved) {
      try {
        const legacySchedule = JSON.parse(legacySaved);
        // Migrate to User 1
        this.state.set({
          users: [DEFAULT_USER],
          schedules: { [DEFAULT_USER.id]: legacySchedule },
          activeUserId: DEFAULT_USER.id
        });
      } catch (e) {
        // Reset to default
        this.resetToDefault();
      }
    } else {
      this.resetToDefault();
    }
  }

  private resetToDefault() {
    this.state.set({
      users: [DEFAULT_USER],
      schedules: { [DEFAULT_USER.id]: DEFAULT_SCHEDULE },
      activeUserId: DEFAULT_USER.id
    });
  }

  private saveState(state: AppState) {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.storageKey, JSON.stringify(state));
    }
  }
  
  private startScheduleCheck() {
    if (typeof window !== 'undefined') {
      setInterval(() => this.checkSchedule(), 10000); // Check every 10 seconds
    }
  }

  private checkSchedule() {
    const schedule = this.activeSchedule();
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const getMinutes = (timeStr: string) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const foundCurrent = schedule.find(item => {
      const start = getMinutes(item.startTime);
      const end = getMinutes(item.endTime);
      return currentMinutes >= start && currentMinutes < end;
    });

    this.currentItem.set(foundCurrent);

    if (foundCurrent) {
      const sorted = [...schedule].sort((a, b) => a.startTime.localeCompare(b.startTime));
      const currentIndex = sorted.findIndex(i => i.id === foundCurrent.id);
      this.nextItem.set(sorted[currentIndex + 1]);
    } else {
      const sorted = [...schedule].sort((a, b) => a.startTime.localeCompare(b.startTime));
      const next = sorted.find(item => getMinutes(item.startTime) > currentMinutes);
      this.nextItem.set(next);
    }
  }
  
  // --- Actions ---

  setActiveUser(userId: string) {
    this.state.update(s => ({ ...s, activeUserId: userId }));
    this.checkSchedule(); // Immediate update
  }

  updateSchedule(newSchedule: ScheduleItem[], userId?: string) {
    const targetUserId = userId || this.activeUserId();
    this.state.update(s => ({
      ...s,
      schedules: {
        ...s.schedules,
        [targetUserId]: newSchedule
      }
    }));
  }

  addUser(user: UserProfile) {
    this.state.update(s => ({
      ...s,
      users: [...s.users, user],
      schedules: {
        ...s.schedules,
        [user.id]: DEFAULT_SCHEDULE // Default schedule for new user
      }
    }));
  }

  updateUser(updatedUser: UserProfile) {
    this.state.update(s => ({
      ...s,
      users: s.users.map(u => u.id === updatedUser.id ? updatedUser : u)
    }));
  }

  deleteUser(userId: string) {
    this.state.update(s => {
      const newUsers = s.users.filter(u => u.id !== userId);
      // If we deleted the active user, switch to the first available
      let newActiveId = s.activeUserId;
      if (userId === s.activeUserId) {
        newActiveId = newUsers.length > 0 ? newUsers[0].id : '';
      }
      
      const { [userId]: deleted, ...remainingSchedules } = s.schedules;
      
      return {
        users: newUsers,
        schedules: remainingSchedules,
        activeUserId: newActiveId
      };
    });
  }
}