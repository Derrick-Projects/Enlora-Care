import { Home, Calendar, Utensils, Heart, Video, Activity, StickyNote, Settings as SettingsIcon } from 'lucide-react';
import type { Page } from '../App';

interface NavigationProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

export function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const navItems = [
    { id: 'home' as Page, icon: Home, label: 'Home' },
    { id: 'appointments' as Page, icon: Calendar, label: 'Appointments' },
    { id: 'nutrition' as Page, icon: Utensils, label: 'Nutrition' },
    { id: 'support' as Page, icon: Heart, label: 'Support' },
    { id: 'notes' as Page, icon: StickyNote, label: 'Notes' },
    { id: 'telehealth' as Page, icon: Video, label: 'Telehealth' },
    { id: 'symptoms' as Page, icon: Activity, label: 'Symptoms' },
    { id: 'settings' as Page, icon: SettingsIcon, label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-blue-200 z-50 shadow-lg">
      <div className="max-w-screen-xl mx-auto px-2 sm:px-4">
        <div className="grid grid-cols-8 gap-0.5 sm:gap-2 md:gap-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`flex flex-col items-center justify-center py-3 px-1 sm:px-2 md:px-3 transition-all rounded-lg min-h-[68px] ${
                  isActive ? 'text-blue-700 bg-yellow-100' : 'text-slate-600 hover:text-blue-600 hover:bg-yellow-50'
                }`}
              >
                <Icon className="size-5 sm:size-6 mb-1 flex-shrink-0" />
                <span className="text-[10px] sm:text-xs leading-tight text-center">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}