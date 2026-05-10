import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { StudyTask, Subject } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CardModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  subjects: Subject[];
  onClose: () => void;
  onSave: (task: StudyTask) => void;
}

export const CardModal: React.FC<CardModalProps> = ({ 
  isOpen, 
  editingTask, 
  subjects,
  onClose, 
  onSave 
}) => {
  const [subjectId, setSubjectId] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (editingTask) {
      setSubjectId(editingTask.subjectId);
      setTopic(editingTask.topic);
      setDescription(editingTask.description);
    } else {
      setSubjectId(subjects[0]?.id || '');
      setTopic('');
      setDescription('');
    }
  }, [editingTask, isOpen, subjects]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) {
      alert('Crie uma matéria na aba "Matérias" primeiro!');
      return;
    }
    onSave({
      id: editingTask?.id || Date.now().toString(),
      subjectId,
      topic,
      description,
      status: editingTask?.status || 'pending'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-app-surface border border-app-border rounded-2xl shadow-2xl p-6 flex flex-col max-h-[90vh]"
          >
            <div className="flex justify-between items-center mb-6 px-1">
              <h2 className="text-xl font-bold text-white">
                {editingTask ? 'Editar Sessão' : 'Nova Sessão'}
              </h2>
              <button onClick={onClose} className="p-2 text-app-text-muted hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
              <div>
                <label className="block text-[10px] font-bold text-app-text-muted mb-2 tracking-widest uppercase px-1">Selecione a Matéria</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  required
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-app-primary/50 focus:border-app-primary appearance-none cursor-pointer"
                >
                  <option value="" disabled>Escolha uma matéria...</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id} className="bg-app-surface">{s.name}</option>
                  ))}
                </select>
                {subjects.length === 0 && (
                  <p className="mt-2 text-[10px] text-red-400 font-bold px-1 uppercase">Crie matérias na aba lateral primeiro!</p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-app-text-muted mb-2 tracking-widest uppercase px-1">Tópico</label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-app-primary/50 focus:border-app-primary transition-all"
                  placeholder="Ex: Revolução Francesa"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-app-text-muted mb-2 tracking-widest uppercase px-1">Descrição</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-app-primary/50 focus:border-app-primary transition-all resize-none"
                  placeholder="O que você precisa focar hoje?"
                />
              </div>

              <div className="flex gap-3 pt-4 sticky bottom-0 bg-app-surface py-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 rounded-xl border border-app-border text-app-text-muted hover:text-white transition-all font-bold text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-app-primary text-white hover:bg-opacity-90 transition-all font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
