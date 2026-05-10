import React from 'react';
import { 
  Calendar, 
  Book, 
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  activeTab: 'planner' | 'subjects';
  setActiveTab: (tab: 'planner' | 'subjects') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  setIsOpen, 
  activeTab, 
  setActiveTab 
}) => {
  const navItems = [
    { id: 'planner' as const, icon: Calendar, label: 'Planejador Semanal' },
    { id: 'subjects' as const, icon: Book, label: 'Matérias' },
  ];

  return (
    <>
      {/* Mobile Menu Toggle */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed top-6 left-6 z-50 p-3 bg-app-surface border border-app-border rounded-xl text-white hover:text-app-primary transition-all md:hidden"
        >
          <Menu size={20} />
        </button>
      )}

      <aside 
        style={{ 
          width: isOpen ? 256 : 0, 
          opacity: isOpen ? 1 : 0,
          transition: 'all 0.3s ease-in-out'
        }}
        className={cn(
          "bg-app-sidebar border-r border-app-border flex flex-col h-full shrink-0 z-40 overflow-hidden relative",
          !isOpen && "border-none"
        )}
      >
        <div className="w-[256px]">
          {/* Brand */}
          <div className="h-20 flex items-center justify-between px-8 border-b border-app-border/30">
            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">
              Estudos<span className="text-app-primary">.</span>
            </h1>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-2 text-app-text-muted hover:text-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 space-y-2 pt-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                  activeTab === item.id 
                    ? "bg-app-surface text-white shadow-sm border border-app-border" 
                    : "text-app-text-muted hover:text-white hover:bg-app-surface-hover/50"
                )}
              >
                <item.icon size={20} className={cn("transition-colors", activeTab === item.id ? "text-app-primary" : "text-app-text-muted group-hover:text-white")} />
                <span className="text-sm font-semibold">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Desktop Toggle (Floating when sidebar is closed) */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed top-5 left-8 z-50 p-2 text-app-text-muted hover:text-white transition-all hidden md:block"
        >
          <ChevronRight size={24} />
        </button>
      )}
    </>
  );
};
