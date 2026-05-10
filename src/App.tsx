/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Board } from './components/Board';
import { SubjectsView } from './components/SubjectsView';
import { AppState, getInitialWeekData } from './types';
import { getYear, getWeek } from 'date-fns';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'planner' | 'subjects'>('planner');

  const [appState, setAppState] = useState<AppState>(() => {
    const now = new Date();
    const weekKey = `${getYear(now)}-${getWeek(now)}`;
    const defaultState: AppState = {
      weeks: {
        [weekKey]: getInitialWeekData()
      },
      subjects: []
    };

    try {
      const saved = localStorage.getItem('study_planner_data_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            weeks: parsed.weeks || defaultState.weeks,
            subjects: Array.isArray(parsed.subjects) ? parsed.subjects : []
          };
        }
      }
    } catch (e) {
      console.error("Failed to load state", e);
    }
    
    return defaultState;
  });

  useEffect(() => {
    localStorage.setItem('study_planner_data_v2', JSON.stringify(appState));
  }, [appState]);

  return (
    <div className="flex h-screen w-full bg-app-bg text-app-text selection:bg-app-primary selection:text-white overflow-hidden">
      <Sidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="flex-1 flex flex-col h-full min-w-0 relative">
        {activeTab === 'planner' ? (
          <Board appState={appState} setAppState={setAppState} isSidebarOpen={sidebarOpen} />
        ) : (
          <SubjectsView appState={appState} setAppState={setAppState} isSidebarOpen={sidebarOpen} />
        )}
      </main>
    </div>
  );
}

