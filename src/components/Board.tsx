import React, { useState, useRef, useMemo } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors, 
  DragStartEvent, 
  DragOverEvent, 
  DragEndEvent,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { 
  AppState, 
  DAYS_CONFIG, 
  StudyTask, 
  DayID, 
  getInitialWeekData 
} from '../types';
import { DayColumn } from './DayColumn';
import { StudyCard } from './StudyCard';
import { CardModal } from './CardModal';
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw,
  Grab,
  Plus
} from 'lucide-react';
import { cn } from '../lib/utils';
import { 
  format, 
  startOfWeek, 
  addDays, 
  addWeeks, 
  subWeeks, 
  getWeek, 
  getYear,
  isSameDay
} from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

interface BoardProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
  isSidebarOpen: boolean;
}

export const Board: React.FC<BoardProps> = ({ appState, setAppState, isSidebarOpen }) => {
  const [currentViewDate, setCurrentViewDate] = useState(new Date());
  const [activeTask, setActiveTask] = useState<{task: StudyTask, dayId: string} | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<{task: StudyTask, dayId: DayID} | null>(null);
  const [targetDay, setTargetDay] = useState<DayID | null>(null);

  // Panning State
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const innerBoardRef = useRef<HTMLDivElement>(null);

  const weekKey = `${getYear(currentViewDate)}-${getWeek(currentViewDate)}`;
  const currentWeekData = useMemo(() => appState.weeks[weekKey] || getInitialWeekData(), [appState.weeks, weekKey]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = active.data.current?.task as StudyTask;
    const dayId = active.data.current?.dayId as string;
    if (task && dayId) setActiveTask({ task, dayId });
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Disable inter-column dragging as requested to prevent "bugs" and fulfill "non-transferable" requirement
    return;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const activeContainer = active.data.current?.dayId as DayID;
      const overContainer = (over.data.current?.dayId || over.id) as DayID;

      // Only allow reordering within the same container (day)
      if (activeContainer === overContainer) {
        const newWeeks = { ...appState.weeks };
        const week = { ...newWeeks[weekKey] };
        const items = [...week[activeContainer]];
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        week[activeContainer] = arrayMove(items, oldIndex, newIndex);
        newWeeks[weekKey] = week;
        setAppState({ ...appState, weeks: newWeeks });
      }
    }
    setActiveTask(null);
  };

  const openAddModal = (dayId: DayID) => {
    setTargetDay(dayId);
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task: StudyTask, dayId: string) => {
    setEditingTask({ task, dayId: dayId as DayID });
    setTargetDay(dayId as DayID);
    setModalOpen(true);
  };

  const handleDeleteTask = (taskId: string, dayId: string) => {
    const newWeeks = { ...appState.weeks };
    if (!newWeeks[weekKey]) return;
    const week = { ...newWeeks[weekKey] };
    if (!week[dayId as DayID]) return;
    
    week[dayId as DayID] = week[dayId as DayID].filter(t => t.id !== taskId);
    newWeeks[weekKey] = week;
    setAppState({ ...appState, weeks: newWeeks });
  };

  const handleToggleStatus = (taskId: string, dayId: string) => {
    const newWeeks = { ...appState.weeks };
    const week = { ...newWeeks[weekKey] };
    const tasks = [...(week[dayId as DayID] || [])];
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
      const task = { ...tasks[taskIndex] };
      task.status = task.status === 'completed' ? 'pending' : 'completed';
      tasks[taskIndex] = task;
      week[dayId as DayID] = tasks;
      newWeeks[weekKey] = week;
      setAppState({ ...appState, weeks: newWeeks });
    }
  };

  const handleSaveTask = (task: StudyTask) => {
    if (!targetDay) return;
    
    const newWeeks = { ...appState.weeks };
    if (!newWeeks[weekKey]) newWeeks[weekKey] = getInitialWeekData();
    const week = { ...newWeeks[weekKey] };
    const day = targetDay;

    if (editingTask) {
      const index = week[day].findIndex(t => t.id === task.id);
      if (index !== -1) {
        week[day][index] = task;
      }
    } else {
      week[day] = [...week[day], task];
    }

    newWeeks[weekKey] = week;
    setAppState({ ...appState, weeks: newWeeks });
    setModalOpen(false);
  };

  // Week Navigation
  const nextWeek = () => setCurrentViewDate(prev => addWeeks(prev, 1));
  const prevWeek = () => setCurrentViewDate(prev => subWeeks(prev, 1));
  const resetToToday = () => setCurrentViewDate(new Date());

  // Date Calculation
  const weekStart = startOfWeek(currentViewDate, { weekStartsOn: 1 });
  const weekLabel = `Semana ${format(weekStart, 'dd/MM')} - ${format(addDays(weekStart, 6), 'dd/MM')}`;

  const handleMouseDown = (e: React.MouseEvent) => {
    // Prevent panning when clicking buttons, selects, or interactive elements
    const target = e.target as HTMLElement;
    const isInteractive = target.closest('button') || target.closest('select') || target.closest('input') || target.closest('.study-card');
    
    if (e.button === 0 && !activeTask && !isInteractive) {
      setIsPanning(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setOffset(prev => ({
        x: prev.x + e.movementX,
        y: prev.y + e.movementY
      }));
    }
  };

  const handleMouseUp = () => setIsPanning(false);

  const resetPan = () => setOffset({ x: 0, y: 0 });

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full select-none">
      {/* Header with Navigation */}
      <header className={cn(
        "h-20 flex-shrink-0 flex items-center justify-between border-b border-app-border z-10 bg-app-bg/80 backdrop-blur-md transition-all duration-300",
        isSidebarOpen ? "px-8" : "pl-20 pr-8"
      )}>
        <div className="flex items-center gap-6">
          <h2 className="text-2xl font-bold text-white tracking-tighter">Planejador</h2>
          
          <div className="flex items-center bg-app-surface border border-app-border rounded-xl p-1 shadow-sm">
            <button onClick={prevWeek} className="p-2 text-app-text-muted hover:text-white transition-colors">
              <ChevronLeft size={18} />
            </button>
            <div className="px-3 text-sm font-bold text-white min-w-[150px] text-center">
              {weekLabel}
            </div>
            <button onClick={nextWeek} className="p-2 text-app-text-muted hover:text-white transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>

          <button 
            onClick={resetToToday}
            className="text-xs font-bold text-app-primary hover:text-white transition-colors px-3 py-1 bg-app-primary/10 rounded-full border border-app-primary/20"
          >
            Hoje
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={resetPan} 
            className="p-2.5 rounded-xl border border-app-border text-app-text-muted hover:text-white hover:bg-app-surface transition-all"
            title="Centralizar Visualização"
          >
            <RotateCcw size={18} />
          </button>
          <div className="flex items-center gap-2 px-3 py-2 bg-app-surface border border-app-border rounded-xl">
            <Grab size={14} className="text-app-primary" />
            <span className="text-[10px] font-bold text-app-text-muted">ARRASTE PARA MOVER</span>
          </div>
        </div>
      </header>

      <div 
        ref={boardRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={cn(
          "flex-1 overflow-hidden p-0 relative bg-[radial-gradient(#46464f_1px,transparent_1px)] [background-size:32px_32px]",
          isPanning ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <div 
          ref={innerBoardRef}
          style={{ 
            transform: `translate(${offset.x}px, ${offset.y}px)`,
          }}
          className="p-32 flex gap-8 h-fit transition-none"
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-6 items-start">
              {DAYS_CONFIG.map((day, index) => {
                const date = addDays(weekStart, index);
                const isToday = isSameDay(date, new Date());
                const dateLabel = format(date, "dd/MM");
                
                return (
                  <DayColumn 
                    key={day.id} 
                    id={day.id} 
                    label={`${day.label} - ${dateLabel}`}
                    tasks={currentWeekData[day.id] || []} 
                    subjects={appState.subjects}
                    onAddTask={openAddModal}
                    onEditTask={openEditModal}
                    onDeleteTask={handleDeleteTask}
                    onToggleStatus={handleToggleStatus}
                  />
                );
              })}
            </div>

            <DragOverlay 
              portalContainer={innerBoardRef.current}
              dropAnimation={{
                sideEffects: defaultDropAnimationSideEffects({
                  styles: { active: { opacity: '0.5' } },
                }),
              }}
            >
              {activeTask ? (
                <StudyCard 
                  task={activeTask.task} 
                  dayId={activeTask.dayId} 
                  subjects={appState.subjects}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onToggleStatus={() => {}}
                />
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      {modalOpen && targetDay && (
        <CardModal 
          isOpen={modalOpen}
          editingTask={editingTask?.task || null}
          subjects={appState.subjects}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveTask}
        />
      )}
    </div>
  );
};
