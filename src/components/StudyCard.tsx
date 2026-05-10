import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StudyTask, Subject } from '../types';
import { Edit2, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '../lib/utils';

interface StudyCardProps {
  task: StudyTask;
  dayId: string;
  subjects: Subject[];
  onEdit: (task: StudyTask, dayId: string) => void;
  onDelete: (taskId: string, dayId: string) => void;
  onToggleStatus: (taskId: string, dayId: string) => void;
}

export const StudyCard: React.FC<StudyCardProps> = ({ task, dayId, subjects, onEdit, onDelete, onToggleStatus }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id, data: { task, dayId } });

  const subject = subjects.find(s => s.id === task.subjectId);
  const color = subject?.color || '#6366f1';

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.3 : 1,
  };

  const isCompleted = task.status === 'completed';

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "study-card group bg-app-surface/90 border border-app-border rounded-xl p-4 transition-all hover:border-app-primary/50 cursor-grab active:cursor-grabbing relative overflow-hidden",
        isDragging && "shadow-2xl ring-2 ring-app-primary/50",
        isCompleted && "bg-app-bg text-app-text-muted"
      )}
      {...attributes}
      {...listeners}
    >
      {/* Category Tag */}
      <div className="flex justify-between items-start mb-3">
        <span 
          className="text-[10px] font-semibold px-2 py-0.5 rounded-md border"
          style={{ 
            color: isCompleted ? '#6b7280' : color, 
            backgroundColor: isCompleted ? '#37415130' : `${color}15`,
            borderColor: isCompleted ? '#37415160' : `${color}30`
          }}
        >
          {subject?.name || (task as any).subject || 'Sem Matéria'}
        </span>

        {/* Actions - Hidden by default, visible on hover */}
        <div className="flex gap-1">
          <button 
            type="button"
            onPointerDown={(e) => e.stopPropagation()} 
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleStatus(task.id, dayId);
            }}
            className={cn(
              "p-1.5 rounded-lg hover:bg-app-surface-hover transition-colors cursor-pointer",
              isCompleted ? "text-green-500" : "text-app-text-muted hover:text-white"
            )}
          >
            {isCompleted ? <CheckCircle2 size={16} /> : <Circle size={16} />}
          </button>
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-1">
            <button 
              type="button"
              onPointerDown={(e) => e.stopPropagation()} 
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(task, dayId);
              }}
              className="p-1.5 rounded-lg hover:bg-app-surface-hover text-app-text-muted hover:text-white transition-colors cursor-pointer"
            >
              <Edit2 size={12} />
            </button>
            <button 
              type="button"
              onPointerDown={(e) => e.stopPropagation()} 
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(task.id, dayId);
              }}
              className="p-1.5 rounded-lg hover:bg-app-surface-hover text-app-text-muted hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>

      <h4 className={cn(
        "text-sm font-bold mb-2 leading-tight uppercase tracking-tight",
        isCompleted ? "text-app-text-muted line-through" : "text-white"
      )}>
        {task.topic}
      </h4>
      <p className={cn(
        "text-xs line-clamp-2 leading-relaxed mb-4",
        isCompleted ? "text-app-text-muted/50" : "text-app-text-muted"
      )}>
        {task.description}
      </p>

      {/* Subtle bottom gradient indicator */}
      <div 
        className={cn(
          "absolute bottom-0 left-0 w-full h-[2px] opacity-30",
          isCompleted && "hidden"
        )}
        style={{ backgroundColor: color }}
      />
    </div>
  );
};
