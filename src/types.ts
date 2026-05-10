/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export interface StudyTask {
  id: string;
  subjectId: string;
  topic: string;
  description: string;
  status: 'pending' | 'completed';
}

export type DayID = 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado' | 'domingo';

export interface WeekData {
  [key: string]: StudyTask[]; // key is DayID
}

export interface AppState {
  weeks: {
    [weekKey: string]: WeekData;
  };
  subjects: Subject[];
}

export const DAYS_CONFIG: { id: DayID; label: string }[] = [
  { id: 'segunda', label: 'SEGUNDA' },
  { id: 'terca', label: 'TERÇA' },
  { id: 'quarta', label: 'QUARTA' },
  { id: 'quinta', label: 'QUINTA' },
  { id: 'sexta', label: 'SEXTA' },
  { id: 'sabado', label: 'SÁBADO' },
  { id: 'domingo', label: 'DOMINGO' },
];

export const getInitialWeekData = (): WeekData => ({
  segunda: [],
  terca: [],
  quarta: [],
  quinta: [],
  sexta: [],
  sabado: [],
  domingo: []
});
