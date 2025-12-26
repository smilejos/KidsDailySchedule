import { ApplicationConfig, provideZoneChangeDetection, importProvidersFrom } from '@angular/core';
import { LucideAngularModule, Settings, Plus, Trash2, X, Sparkles, Loader2, Save, GripVertical, ChevronLeft, Edit3, LayoutDashboard, Columns, Users } from 'lucide-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    importProvidersFrom(LucideAngularModule.pick({ Settings, Plus, Trash2, X, Sparkles, Loader2, Save, GripVertical, ChevronLeft, Edit3, LayoutDashboard, Columns, Users }))
  ]
};
