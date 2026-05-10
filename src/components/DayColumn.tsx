import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { StudyTask, DayID, Subject } from '../types';
import { StudyCard } from './StudyCard';
import { Plus, Inbox } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DayColumnProps {
  id: DayID;
  label: string;
  tasks: StudyTask[];
  subjects: Subject[];
  onAddTask: (dayId: DayID) => void;
  onEditTask: (task: StudyTask, dayId: string) => void;
  onDeleteTask: (taskId: string, dayId: string) => void;
  onToggleStatus: (taskId: string, dayId: string) => void;
}

export const DayColumn: React.FC<DayColumnProps> = ({ 
  id, 
  label, 
  tasks, 
  subjects,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleStatus
}) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className="flex flex-col w-[280px] h-full shrink-0 group">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 px-1">
        <h3 className="text-[11px] font-bold text-app-text-muted tracking-widest uppercase">
          {label}
        </h3>
        <span className="bg-app-surface text-app-text-muted text-[10px] font-bold px-2 py-0.5 rounded-full border border-app-border">
          {tasks.length}
        </span>
      </div>

      {/* Cards Scrollable Area */}
      <div 
        ref={setNodeRef}
        className={cn(
          "flex-1 flex flex-col gap-3 overflow-y-auto pb-4 pr-1 transition-colors rounded-xl min-h-[200px]",
          isOver && "bg-app-surface/30 ring-1 ring-inset ring-app-primary/20"
        )}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          <AnimatePresence mode="popLayout" initial={false}>
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 400, 
                    damping: 30, 
                    mass: 0.8,
                    layout: { duration: 0.2 }
                  }}
                >
                  <StudyCard 
                    task={task} 
                    dayId={id} 
                    subjects={subjects}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    onToggleStatus={onToggleStatus}
                  />
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-app-text-muted/40 p-6 border border-dashed border-app-border rounded-2xl bg-app-surface/10 mt-2 pointer-events-none"
              >
                <Inbox size={32} strokeWidth={1.5} className="mb-2 opacity-50" />
                <p className="text-[11px] font-medium text-center">Nenhuma matéria planejada</p>
              </motion.div>
            )}
          </AnimatePresence>
        </SortableContext>
      </div>

      {/* Add Button */}
      <button
        onClick={() => onAddTask(id)}
        className="mt-2 w-full flex items-center justify-center gap-2 py-3 border border-dashed border-app-border rounded-xl text-app-text-muted hover:text-white hover:border-app-primary/50 hover:bg-app-primary/5 transition-all group font-medium text-xs"
      >
        <Plus size={14} className="group-hover:scale-110 transition-transform" />
        Adicionar Matéria
      </button>
    </div>
  );
};
