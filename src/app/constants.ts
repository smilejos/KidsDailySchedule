import { ScheduleItem, UserProfile } from './models/schedule.model';

export const DEFAULT_USER: UserProfile = {
  id: 'user-1',
  name: 'Kid 1',
  avatar: '👤',
  color: 'bg-blue-500'
};

export const DEFAULT_SCHEDULE: ScheduleItem[] = [
  {
    id: '1',
    title: 'Tea Time',
    startTime: '17:30',
    endTime: '17:45',
    icon: '🍵',
    color: 'bg-orange-100 text-orange-800 border-orange-200',
  },
  {
    id: '2',
    title: 'Bath Time',
    startTime: '17:45',
    endTime: '18:00',
    icon: '🛁',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  {
    id: '3',
    title: 'Homework',
    startTime: '18:00',
    endTime: '19:00',
    icon: '📚',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  {
    id: '4',
    title: 'Dinner Time',
    startTime: '19:00',
    endTime: '20:00',
    icon: '🍽️',
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  {
    id: '5',
    title: 'Reviewing Time',
    startTime: '20:00',
    endTime: '20:30',
    icon: '📝',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  {
    id: '6',
    title: 'Playing Time',
    startTime: '20:30',
    endTime: '21:00',
    icon: '🎮',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
  },
];

export const AVAILABLE_ICONS = [
  '🛌', '🚿', '🦷', '👗', '🥞', '🏫', '🎒', '🚌',
  '📝', '📚', '🎨', '🧩', '🧱', '🎮', '📺', '🤸',
  '⚽', '🚲', '🍎', '🥪', '🥨', '🥛', '🍽️', '🥣',
  '🛁', '🥱', '🧸', '🧹', '🧺', '✨', '🍵', '🌲',
  '🌞', '🌙', '🎉', '👕', '🧥', '💊', '🩺', '🎹',
  '🎸', '🏊', '🐶', '🐱', '🪴', '💻', '🖍️'
];
