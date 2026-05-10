import React, { useState } from 'react';
import { AppState, StudyTask, Subject } from '../types';
import { Search, Book, Trash2, Edit2, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

interface SubjectsViewProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
  isSidebarOpen: boolean;
}

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', 
  '#84cc16', '#22c55e', '#10b981', '#14b8a6', 
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', 
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', 
  '#f43f5e', '#64748b'
];

export const SubjectsView: React.FC<SubjectsViewProps> = ({ appState: data, setAppState: setData, isSidebarOpen }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#6366f1');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    const newSubject: Subject = {
      id: editingId || Date.now().toString(),
      name: newSubjectName,
      color: newSubjectColor
    };

    let newSubjects;
    if (editingId) {
      newSubjects = data.subjects.map(s => s.id === editingId ? newSubject : s);
    } else {
      newSubjects = [...data.subjects, newSubject];
    }

    setData({ ...data, subjects: newSubjects });
    resetForm();
  };

  const resetForm = () => {
    setIsAddingMode(false);
    setNewSubjectName('');
    setNewSubjectColor('#6366f1');
    setEditingId(null);
  };

  const startEdit = (subs: Subject) => {
    setEditingId(subs.id);
    setNewSubjectName(subs.name);
    setNewSubjectColor(subs.color);
    setIsAddingMode(true);
  };

  const deleteSubject = (id: string) => {
    const newSubjects = data.subjects.filter(s => s.id !== id);
    setData({ ...data, subjects: newSubjects });
  };

  // Group tasks by subjectId
  const taskCountMap: { [key: string]: number } = {};
  if (data.weeks) {
    Object.values(data.weeks).forEach(week => {
      if (week && typeof week === 'object') {
        Object.values(week).forEach(dayTasks => {
          if (Array.isArray(dayTasks)) {
            dayTasks.forEach(task => {
              if (task && task.subjectId) {
                taskCountMap[task.subjectId] = (taskCountMap[task.subjectId] || 0) + 1;
              }
            });
          }
        });
      }
    });
  }

  const filteredSubjects = (data.subjects || []).filter(s => 
    s && s.name && s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <header className={cn(
        "h-20 flex-shrink-0 flex items-center justify-between border-b border-app-border z-10 bg-app-bg transition-all duration-300",
        isSidebarOpen ? "px-8" : "pl-20 pr-8"
      )}>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Matérias de Estudo
        </h2>
        
        <div className="flex items-center gap-4 flex-1 max-w-2xl px-8">
          <div className="flex items-center bg-app-surface border border-app-border rounded-xl px-4 py-2 w-full">
            <Search size={18} className="text-app-text-muted" />
            <input 
              type="text" 
              placeholder="Pesquisar..." 
              className="bg-transparent border-none focus:outline-none text-white text-sm w-full ml-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsAddingMode(true)}
            className="whitespace-nowrap px-4 py-2 bg-app-primary text-white rounded-xl font-bold text-sm hover:bg-opacity-90 transition-all flex items-center gap-2"
          >
            <Plus size={18} />
            Criar Matéria
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        {isAddingMode && (
          <div className="mb-10 bg-app-surface border border-app-primary/30 rounded-2xl p-6 shadow-xl animate-in fade-in slide-in-from-top-4">
            <h3 className="text-lg font-bold text-white mb-4">{editingId ? 'Editar Matéria' : 'Nova Matéria'}</h3>
            <form onSubmit={handleAddSubject} className="flex flex-col gap-6">
              <div className="max-w-md">
                <label className="block text-[10px] font-bold text-app-text-muted mb-2 tracking-widest uppercase px-1">NOME DA MATÉRIA</label>
                <input 
                  autoFocus
                  type="text" 
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-app-primary/50 transition-all"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  placeholder="Ex: Matemática, História..."
                />
              </div>

              <div className="flex-1">
                <label className="block text-[10px] font-bold text-app-text-muted mb-3 tracking-widest uppercase px-1">COR DA MATÉRIA</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewSubjectColor(color)}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-all p-0",
                        newSubjectColor === color ? "border-white scale-110 shadow-lg" : "border-transparent"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-app-bg border border-app-border rounded-xl px-3 py-2 flex-1">
                    <input 
                      type="color" 
                      className="w-8 h-8 bg-transparent border-none rounded cursor-pointer p-0"
                      value={newSubjectColor}
                      onChange={(e) => setNewSubjectColor(e.target.value)}
                    />
                    <input 
                      type="text"
                      className="bg-transparent border-none focus:outline-none text-white text-xs font-mono uppercase w-full"
                      value={newSubjectColor}
                      onChange={(e) => setNewSubjectColor(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={resetForm} className="px-6 py-3 rounded-xl border border-app-border text-app-text-muted hover:text-white transition-colors">Cancelar</button>
                    <button type="submit" className="px-6 py-3 rounded-xl bg-app-primary text-white font-bold transition-all hover:shadow-lg hover:shadow-app-primary/20">Salvar</button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSubjects.map(sub => (
            <div key={sub.id} className="bg-app-surface border border-app-border rounded-2xl p-6 hover:border-app-primary/50 transition-all group relative">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-app-primary transition-colors">{sub.name}</h3>
                  <p className="text-sm text-app-text-muted mt-1">{taskCountMap[sub.id] || 0} sessões</p>
                </div>
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: sub.color }}
                />
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => startEdit(sub)}
                  className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg bg-app-bg text-app-text-muted hover:text-white border border-app-border"
                >
                  <Edit2 size={14} /> <span className="text-[10px] font-bold">EDITAR</span>
                </button>
                <button 
                  onClick={() => deleteSubject(sub.id)}
                  className="p-2 rounded-lg bg-app-bg text-app-text-muted hover:text-red-400 border border-app-border"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          {filteredSubjects.length === 0 && !isAddingMode && (
            <div className="col-span-full flex flex-col items-center justify-center p-20 text-app-text-muted text-center border-2 border-dashed border-app-border rounded-3xl opacity-50">
              <Book size={48} className="mb-4" />
              <p className="text-lg font-medium">Nenhuma matéria criada</p>
              <button 
                onClick={() => setIsAddingMode(true)}
                className="mt-4 px-4 py-2 bg-app-primary/20 text-app-primary rounded-xl font-bold border border-app-primary/30"
              >
                Criar minha primeira matéria
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
