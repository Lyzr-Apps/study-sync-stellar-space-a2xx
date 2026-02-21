'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { FiHome, FiCalendar, FiTarget, FiPlus, FiTrash2, FiSend, FiAlertTriangle, FiClock, FiBook, FiActivity, FiChevronRight, FiHeart, FiZap, FiLoader, FiCheck, FiInfo, FiChevronDown, FiChevronUp, FiCoffee, FiStar, FiBookOpen, FiTrendingUp } from 'react-icons/fi'
import { HiOutlineAcademicCap, HiOutlineLightBulb, HiOutlineSparkles } from 'react-icons/hi'
import { BiSpa } from 'react-icons/bi'

// ============================================================
// Types
// ============================================================

interface Deadline {
  id: string;
  subject: string;
  date: string;
  prepHours: number;
  priority: 'High' | 'Medium' | 'Low';
}

interface Extracurricular {
  id: string;
  activity: string;
  schedule: 'Daily' | 'Weekly' | 'Bi-weekly';
  hoursPerWeek: number;
}

interface Entrepreneurial {
  id: string;
  activity: string;
  description: string;
  hoursPerWeek: number;
}

interface ChatMessage {
  role: 'user' | 'agent';
  content: string;
  timestamp: string;
}

interface Goal {
  subject: string;
  target: string;
  progress: string;
  deadline: string;
  status: string;
  milestones: string[];
}

interface Material {
  subject: string;
  title: string;
  type: string;
  status: string;
  notes: string;
}

interface StudySession {
  subject: string;
  start_time: string;
  end_time: string;
  study_technique: string;
  type: string;
}

interface DaySchedule {
  day: string;
  sessions: StudySession[];
  total_hours: number;
}

interface TechniqueRecommendation {
  subject: string;
  technique: string;
  details: string;
  rationale: string;
}

interface WorkloadAlert {
  day: string;
  alert_level: string;
  message: string;
  suggestion: string;
}

interface WellnessReminder {
  time: string;
  type: string;
  message: string;
}

interface PlanSummary {
  total_study_hours: number;
  subjects_covered: string[];
  conflict_resolutions: string[];
  entrepreneurial_hours: number;
  balance_assessment: string;
  key_recommendations: string[];
}

interface StudyPlanData {
  weekly_schedule: DaySchedule[];
  study_technique_recommendations: TechniqueRecommendation[];
  workload_alerts: WorkloadAlert[];
  wellness_reminders: WellnessReminder[];
  summary: PlanSummary;
}

// ============================================================
// Constants
// ============================================================

const STUDY_PLAN_AGENT_ID = '69996e38c9d9dd3effccca24'
const LEARNING_TRACKER_AGENT_ID = '69996e4fc9d9dd3effccca2a'

const AGENTS = [
  { id: STUDY_PLAN_AGENT_ID, name: 'Study Plan Coordinator', purpose: 'Analyzes workload and builds optimized weekly schedules' },
  { id: LEARNING_TRACKER_AGENT_ID, name: 'Learning Tracker', purpose: 'Tracks goals, materials, and provides motivational check-ins' },
]

// ============================================================
// Sample Data
// ============================================================

const SAMPLE_DEADLINES: Deadline[] = [
  { id: 's1', subject: 'Advanced Calculus', date: '2026-03-15', prepHours: 20, priority: 'High' },
  { id: 's2', subject: 'Computer Science', date: '2026-03-10', prepHours: 15, priority: 'High' },
  { id: 's3', subject: 'Business Strategy', date: '2026-03-20', prepHours: 10, priority: 'Medium' },
]

const SAMPLE_EXTRACURRICULARS: Extracurricular[] = [
  { id: 'se1', activity: 'Basketball Practice', schedule: 'Weekly', hoursPerWeek: 4 },
  { id: 'se2', activity: 'Debate Club', schedule: 'Weekly', hoursPerWeek: 2 },
]

const SAMPLE_ENTREPRENEURIAL: Entrepreneurial[] = [
  { id: 'sen1', activity: 'Startup MVP Development', description: 'Building prototype for EdTech platform', hoursPerWeek: 12 },
  { id: 'sen2', activity: 'Investor Meetings', description: 'Pitch prep and networking calls', hoursPerWeek: 3 },
]

const SAMPLE_STUDY_PLAN: StudyPlanData = {
  weekly_schedule: [
    { day: 'Monday', sessions: [
      { subject: 'Advanced Calculus', start_time: '08:00', end_time: '10:00', study_technique: 'Active Recall', type: 'study' },
      { subject: 'Break', start_time: '10:00', end_time: '10:15', study_technique: 'Mindful Breathing', type: 'break' },
      { subject: 'Computer Science', start_time: '10:15', end_time: '12:15', study_technique: 'Pomodoro', type: 'study' },
      { subject: 'Startup MVP Development', start_time: '14:00', end_time: '17:00', study_technique: 'Deep Work', type: 'entrepreneurial' },
    ], total_hours: 7 },
    { day: 'Tuesday', sessions: [
      { subject: 'Business Strategy', start_time: '09:00', end_time: '11:00', study_technique: 'Case Study Analysis', type: 'study' },
      { subject: 'Basketball Practice', start_time: '15:00', end_time: '17:00', study_technique: '', type: 'extracurricular' },
      { subject: 'Advanced Calculus', start_time: '19:00', end_time: '20:30', study_technique: 'Spaced Repetition', type: 'study' },
    ], total_hours: 5.5 },
    { day: 'Wednesday', sessions: [
      { subject: 'Computer Science', start_time: '08:00', end_time: '10:00', study_technique: 'Project-Based Learning', type: 'study' },
      { subject: 'Startup MVP Development', start_time: '11:00', end_time: '14:00', study_technique: 'Deep Work', type: 'entrepreneurial' },
      { subject: 'Break', start_time: '14:00', end_time: '14:30', study_technique: 'Walking Meditation', type: 'break' },
      { subject: 'Investor Meetings', start_time: '15:00', end_time: '16:30', study_technique: '', type: 'entrepreneurial' },
    ], total_hours: 6.5 },
    { day: 'Thursday', sessions: [
      { subject: 'Advanced Calculus', start_time: '08:00', end_time: '10:00', study_technique: 'Practice Problems', type: 'study' },
      { subject: 'Business Strategy', start_time: '10:30', end_time: '12:00', study_technique: 'Mind Mapping', type: 'study' },
      { subject: 'Debate Club', start_time: '16:00', end_time: '18:00', study_technique: '', type: 'extracurricular' },
    ], total_hours: 5.5 },
    { day: 'Friday', sessions: [
      { subject: 'Computer Science', start_time: '09:00', end_time: '11:00', study_technique: 'Pair Programming', type: 'study' },
      { subject: 'Startup MVP Development', start_time: '13:00', end_time: '17:00', study_technique: 'Sprint Session', type: 'entrepreneurial' },
    ], total_hours: 6 },
    { day: 'Saturday', sessions: [
      { subject: 'Advanced Calculus', start_time: '10:00', end_time: '12:00', study_technique: 'Review Session', type: 'study' },
      { subject: 'Break', start_time: '12:00', end_time: '13:00', study_technique: 'Nature Walk', type: 'break' },
    ], total_hours: 2 },
    { day: 'Sunday', sessions: [
      { subject: 'Weekly Review', start_time: '10:00', end_time: '11:00', study_technique: 'Reflection Journal', type: 'study' },
      { subject: 'Startup MVP Development', start_time: '14:00', end_time: '16:00', study_technique: 'Planning Sprint', type: 'entrepreneurial' },
    ], total_hours: 3 },
  ],
  study_technique_recommendations: [
    { subject: 'Advanced Calculus', technique: 'Active Recall + Spaced Repetition', details: 'Use flashcards for formulas and solve practice problems without notes before checking answers.', rationale: 'Mathematical concepts require deep encoding through retrieval practice.' },
    { subject: 'Computer Science', technique: 'Pomodoro + Project-Based Learning', details: '25-minute focused coding sprints with 5-minute breaks. Build small projects to apply concepts.', rationale: 'Programming benefits from focused bursts and hands-on application.' },
    { subject: 'Business Strategy', technique: 'Case Study Analysis + Mind Mapping', details: 'Analyze real-world business cases and create visual maps connecting key concepts.', rationale: 'Strategic thinking improves with pattern recognition across multiple examples.' },
  ],
  workload_alerts: [
    { day: 'Monday', alert_level: 'warning', message: '7 hours of scheduled activities. Consider reducing load.', suggestion: 'Move one Calculus session to the weekend for better distribution.' },
    { day: 'Wednesday', alert_level: 'caution', message: '6.5 hours with both study and entrepreneurial work.', suggestion: 'Ensure a proper lunch break between sessions.' },
  ],
  wellness_reminders: [
    { time: '10:00 AM', type: 'Movement', message: 'Stand up, stretch, and take a 5-minute walk between study blocks.' },
    { time: '2:00 PM', type: 'Hydration', message: 'Drink water and have a healthy snack to maintain energy levels.' },
    { time: '9:00 PM', type: 'Wind Down', message: 'Begin your evening routine. Avoid screens 30 minutes before sleep.' },
  ],
  summary: {
    total_study_hours: 35.5,
    subjects_covered: ['Advanced Calculus', 'Computer Science', 'Business Strategy'],
    conflict_resolutions: ['Moved Thursday Calculus to morning to avoid overlap with Debate Club', 'Spaced startup work across Mon/Wed/Fri for consistency'],
    entrepreneurial_hours: 15,
    balance_assessment: 'Good balance achieved. Study hours are well-distributed across the week with adequate rest periods. Entrepreneurial commitments are concentrated into focused blocks.',
    key_recommendations: ['Prioritize Calculus exam prep as the deadline is closest', 'Use weekend mornings for review sessions', 'Keep Sunday afternoon light for recovery'],
  },
}

const SAMPLE_GOALS: Goal[] = [
  { subject: 'Advanced Calculus', target: 'Score 90%+ on midterm exam', progress: '65%', deadline: '2026-03-15', status: 'In Progress', milestones: ['Complete Chapter 5 review', 'Finish practice problem sets 1-10', 'Take mock exam'] },
  { subject: 'Computer Science', target: 'Complete data structures project', progress: '40%', deadline: '2026-03-10', status: 'In Progress', milestones: ['Implement binary tree', 'Write unit tests', 'Submit final code'] },
  { subject: 'Business Strategy', target: 'Finish case study analysis paper', progress: '20%', deadline: '2026-03-20', status: 'Not Started', milestones: ['Research 3 companies', 'Draft outline', 'Write final paper'] },
]

const SAMPLE_MATERIALS: Material[] = [
  { subject: 'Advanced Calculus', title: 'Stewart Calculus 9th Edition', type: 'Textbook', status: 'In Use', notes: 'Focus on chapters 5-8 for exam prep' },
  { subject: 'Computer Science', title: 'Introduction to Algorithms (CLRS)', type: 'Textbook', status: 'Reference', notes: 'Use for tree and graph sections' },
  { subject: 'Business Strategy', title: 'Harvard Business Review Cases', type: 'Online Resource', status: 'Pending', notes: 'Download 3 relevant cases for analysis' },
]

const SAMPLE_CHAT: ChatMessage[] = [
  { role: 'user', content: 'What is my current progress on the Calculus exam prep?', timestamp: '2026-02-21T10:00:00Z' },
  { role: 'agent', content: 'You are currently at **65% progress** toward your Advanced Calculus goal of scoring 90%+ on the midterm.\n\n**Completed milestones:**\n- Complete Chapter 5 review\n\n**Remaining milestones:**\n- Finish practice problem sets 1-10\n- Take mock exam\n\nYou have 22 days until the deadline (March 15). Keep up the momentum -- you are on track!', timestamp: '2026-02-21T10:00:05Z' },
]

// ============================================================
// Helpers
// ============================================================

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function getSessionColor(type: string): string {
  switch (type?.toLowerCase()) {
    case 'study': return 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
    case 'break': return 'bg-green-500/20 border-green-500/40 text-green-300'
    case 'entrepreneurial': return 'bg-teal-500/20 border-teal-500/40 text-teal-300'
    case 'extracurricular': return 'bg-sky-500/20 border-sky-500/40 text-sky-300'
    default: return 'bg-muted border-border text-muted-foreground'
  }
}

function getSessionDot(type: string): string {
  switch (type?.toLowerCase()) {
    case 'study': return 'bg-emerald-400'
    case 'break': return 'bg-green-400'
    case 'entrepreneurial': return 'bg-teal-400'
    case 'extracurricular': return 'bg-sky-400'
    default: return 'bg-muted-foreground'
  }
}

function getAlertColor(level: string): string {
  switch (level?.toLowerCase()) {
    case 'warning': case 'high': return 'bg-amber-500/15 border-amber-500/40 text-amber-300'
    case 'caution': case 'medium': return 'bg-yellow-500/15 border-yellow-500/40 text-yellow-300'
    case 'low': case 'info': return 'bg-sky-500/15 border-sky-500/40 text-sky-300'
    default: return 'bg-amber-500/15 border-amber-500/40 text-amber-300'
  }
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'High': return 'bg-red-500/20 text-red-300 border-red-500/30'
    case 'Medium': return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    case 'Low': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    default: return 'bg-muted text-muted-foreground border-border'
  }
}

function getStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case 'in progress': case 'active': case 'in use': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    case 'completed': case 'done': return 'bg-sky-500/20 text-sky-300 border-sky-500/30'
    case 'not started': case 'pending': return 'bg-muted text-muted-foreground border-border'
    case 'at risk': case 'overdue': return 'bg-red-500/20 text-red-300 border-red-500/30'
    case 'reference': return 'bg-violet-500/20 text-violet-300 border-violet-500/30'
    default: return 'bg-muted text-muted-foreground border-border'
  }
}

function parseProgressToNumber(progress: string): number {
  if (!progress) return 0
  const match = progress.match(/(\d+)/)
  return match ? parseInt(match[1], 10) : 0
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// ============================================================
// ErrorBoundary
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-accent text-accent-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Sub-components
// ============================================================

function Sidebar({ activeTab, setActiveTab, activeAgentId }: { activeTab: string; setActiveTab: (t: 'dashboard' | 'studyplan' | 'goals') => void; activeAgentId: string | null }) {
  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: FiHome },
    { key: 'studyplan' as const, label: 'Study Plan', icon: FiCalendar },
    { key: 'goals' as const, label: 'Learning Goals', icon: FiTarget },
  ]

  return (
    <aside className="w-[260px] min-h-screen flex-shrink-0 border-r border-border flex flex-col" style={{ background: 'hsl(160, 30%, 5%)' }}>
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'hsl(160, 70%, 40%)' }}>
            <FiBookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">StudyFlow</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Smart Study Planner</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.key
          const Icon = item.icon
          return (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? 'text-accent-foreground shadow-md' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}
              style={isActive ? { background: 'hsl(160, 70%, 40%)', color: 'white' } : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2 font-medium">Agents</p>
          {AGENTS.map((agent) => (
            <div key={agent.id} className="flex items-start gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 transition-colors ${activeAgentId === agent.id ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-muted-foreground/40'}`} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground/80 truncate">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{agent.purpose}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

function DashboardScreen({
  deadlines, setDeadlines,
  extracurriculars, setExtracurriculars,
  entrepreneurial, setEntrepreneurial,
  onGenerate, planLoading, planError
}: {
  deadlines: Deadline[];
  setDeadlines: React.Dispatch<React.SetStateAction<Deadline[]>>;
  extracurriculars: Extracurricular[];
  setExtracurriculars: React.Dispatch<React.SetStateAction<Extracurricular[]>>;
  entrepreneurial: Entrepreneurial[];
  setEntrepreneurial: React.Dispatch<React.SetStateAction<Entrepreneurial[]>>;
  onGenerate: () => void;
  planLoading: boolean;
  planError: string;
}) {
  const totalDeadlineHours = deadlines.reduce((sum, d) => sum + d.prepHours, 0)
  const totalExtracurricularHours = extracurriculars.reduce((sum, e) => sum + e.hoursPerWeek, 0)
  const totalEntrepreneurialHours = entrepreneurial.reduce((sum, e) => sum + e.hoursPerWeek, 0)
  const totalCommitted = totalDeadlineHours + totalExtracurricularHours + totalEntrepreneurialHours
  const availableHours = Math.max(0, 112 - totalCommitted)
  const isOverloaded = totalCommitted > 80

  const addDeadline = () => {
    setDeadlines(prev => [...prev, { id: generateId(), subject: '', date: '', prepHours: 0, priority: 'Medium' }])
  }

  const updateDeadline = (id: string, field: keyof Deadline, value: string | number) => {
    setDeadlines(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d))
  }

  const removeDeadline = (id: string) => {
    setDeadlines(prev => prev.filter(d => d.id !== id))
  }

  const addExtracurricular = () => {
    setExtracurriculars(prev => [...prev, { id: generateId(), activity: '', schedule: 'Weekly', hoursPerWeek: 0 }])
  }

  const updateExtracurricular = (id: string, field: keyof Extracurricular, value: string | number) => {
    setExtracurriculars(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e))
  }

  const removeExtracurricular = (id: string) => {
    setExtracurriculars(prev => prev.filter(e => e.id !== id))
  }

  const addEntrepreneurial = () => {
    setEntrepreneurial(prev => [...prev, { id: generateId(), activity: '', description: '', hoursPerWeek: 0 }])
  }

  const updateEntrepreneurial = (id: string, field: keyof Entrepreneurial, value: string | number) => {
    setEntrepreneurial(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e))
  }

  const removeEntrepreneurial = (id: string) => {
    setEntrepreneurial(prev => prev.filter(e => e.id !== id))
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground text-sm mt-1">Enter your commitments to generate an optimized study plan.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Input cards */}
          <div className="lg:col-span-2 space-y-5">

            {/* Academic Deadlines */}
            <div className="rounded-xl border border-border p-5 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <HiOutlineAcademicCap className="w-5 h-5" style={{ color: 'hsl(160, 70%, 40%)' }} />
                  <h3 className="font-semibold text-sm">Academic Deadlines</h3>
                </div>
                <button onClick={addDeadline} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-secondary" style={{ color: 'hsl(160, 70%, 40%)' }}>
                  <FiPlus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {deadlines.length === 0 && (
                <p className="text-muted-foreground text-xs text-center py-6">No deadlines added yet. Click &quot;Add&quot; to get started.</p>
              )}
              <div className="space-y-3">
                {deadlines.map((d) => (
                  <div key={d.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-4">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Subject</label>
                      <input type="text" value={d.subject} onChange={(e) => updateDeadline(d.id, 'subject', e.target.value)} placeholder="e.g. Calculus" className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Date</label>
                      <input type="date" value={d.date} onChange={(e) => updateDeadline(d.id, 'date', e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Prep Hrs</label>
                      <input type="number" min={0} value={d.prepHours} onChange={(e) => updateDeadline(d.id, 'prepHours', Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Priority</label>
                      <select value={d.priority} onChange={(e) => updateDeadline(d.id, 'priority', e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button onClick={() => removeDeadline(d.id)} className="p-2 rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Extracurriculars */}
            <div className="rounded-xl border border-border p-5 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FiActivity className="w-5 h-5" style={{ color: 'hsl(160, 70%, 40%)' }} />
                  <h3 className="font-semibold text-sm">Extracurricular Activities</h3>
                </div>
                <button onClick={addExtracurricular} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-secondary" style={{ color: 'hsl(160, 70%, 40%)' }}>
                  <FiPlus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {extracurriculars.length === 0 && (
                <p className="text-muted-foreground text-xs text-center py-6">No activities added yet. Click &quot;Add&quot; to get started.</p>
              )}
              <div className="space-y-3">
                {extracurriculars.map((e) => (
                  <div key={e.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-5">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Activity</label>
                      <input type="text" value={e.activity} onChange={(ev) => updateExtracurricular(e.id, 'activity', ev.target.value)} placeholder="e.g. Basketball" className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Schedule</label>
                      <select value={e.schedule} onChange={(ev) => updateExtracurricular(e.id, 'schedule', ev.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                        <option value="Daily">Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Bi-weekly">Bi-weekly</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Hrs/Week</label>
                      <input type="number" min={0} value={e.hoursPerWeek} onChange={(ev) => updateExtracurricular(e.id, 'hoursPerWeek', Number(ev.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button onClick={() => removeExtracurricular(e.id)} className="p-2 rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Entrepreneurial Commitments */}
            <div className="rounded-xl border border-border p-5 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FiZap className="w-5 h-5" style={{ color: 'hsl(160, 70%, 40%)' }} />
                  <h3 className="font-semibold text-sm">Entrepreneurial Commitments</h3>
                </div>
                <button onClick={addEntrepreneurial} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-secondary" style={{ color: 'hsl(160, 70%, 40%)' }}>
                  <FiPlus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {entrepreneurial.length === 0 && (
                <p className="text-muted-foreground text-xs text-center py-6">No commitments added yet. Click &quot;Add&quot; to get started.</p>
              )}
              <div className="space-y-3">
                {entrepreneurial.map((e) => (
                  <div key={e.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-3">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Activity</label>
                      <input type="text" value={e.activity} onChange={(ev) => updateEntrepreneurial(e.id, 'activity', ev.target.value)} placeholder="e.g. Startup" className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-5">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Description</label>
                      <input type="text" value={e.description} onChange={(ev) => updateEntrepreneurial(e.id, 'description', ev.target.value)} placeholder="e.g. Building MVP" className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Hrs/Week</label>
                      <input type="number" min={0} value={e.hoursPerWeek} onChange={(ev) => updateEntrepreneurial(e.id, 'hoursPerWeek', Number(ev.target.value))} className="w-full mt-1 px-3 py-2 rounded-lg text-sm bg-input border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button onClick={() => removeEntrepreneurial(e.id)} className="p-2 rounded-lg text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Summary panel */}
          <div className="space-y-5">
            {/* Summary Card */}
            <div className="rounded-xl border border-border p-5 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                <FiTrendingUp className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
                Weekly Summary
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-xs text-muted-foreground">Total Committed</span>
                    <span className="text-xl font-bold" style={{ color: isOverloaded ? 'hsl(0, 70%, 60%)' : 'hsl(160, 70%, 40%)' }}>{totalCommitted}h</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (totalCommitted / 112) * 100)}%`, background: isOverloaded ? 'hsl(0, 70%, 50%)' : 'hsl(160, 70%, 40%)' }} />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">of 112 waking hours/week</p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/50">
                    <span className="text-xs text-muted-foreground">Academic Prep</span>
                    <span className="text-sm font-semibold">{totalDeadlineHours}h</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/50">
                    <span className="text-xs text-muted-foreground">Extracurriculars</span>
                    <span className="text-sm font-semibold">{totalExtracurricularHours}h</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/50">
                    <span className="text-xs text-muted-foreground">Entrepreneurial</span>
                    <span className="text-sm font-semibold">{totalEntrepreneurialHours}h</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Available Hours</span>
                    <span className="text-lg font-bold" style={{ color: 'hsl(160, 70%, 40%)' }}>{availableHours}h</span>
                  </div>
                </div>
              </div>

              {isOverloaded && (
                <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-2">
                  <FiAlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-300">You are approaching an overloaded schedule. Consider reducing some commitments for better balance.</p>
                </div>
              )}
            </div>

            {/* Generate Button */}
            <button
              onClick={onGenerate}
              disabled={planLoading || (deadlines.length === 0 && extracurriculars.length === 0 && entrepreneurial.length === 0)}
              className="w-full py-3.5 px-6 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:brightness-110"
              style={{ background: 'hsl(160, 70%, 40%)', color: 'white' }}
            >
              {planLoading ? (
                <>
                  <FiLoader className="w-4 h-4 animate-spin" />
                  Analyzing your workload...
                </>
              ) : (
                <>
                  <HiOutlineSparkles className="w-4 h-4" />
                  Generate Study Plan
                </>
              )}
            </button>

            {planError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                <p className="text-xs text-red-300">{planError}</p>
              </div>
            )}

            {/* Loading skeleton */}
            {planLoading && (
              <div className="rounded-xl border border-border p-5 shadow-lg shadow-black/20 space-y-3" style={{ background: 'hsl(160, 30%, 6%)' }}>
                <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-full rounded bg-muted animate-pulse" />
                <div className="h-3 w-5/6 rounded bg-muted animate-pulse" />
                <div className="h-20 w-full rounded-lg bg-muted animate-pulse mt-2" />
                <div className="h-3 w-2/3 rounded bg-muted animate-pulse" />
                <div className="h-3 w-4/5 rounded bg-muted animate-pulse" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StudyPlanScreen({ studyPlan }: { studyPlan: StudyPlanData | null }) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null)

  if (!studyPlan) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-md">
          <FiCalendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
          <h3 className="text-lg font-semibold mb-2">No Study Plan Generated</h3>
          <p className="text-sm text-muted-foreground">Head to the Dashboard to enter your commitments and generate an optimized study plan.</p>
        </div>
      </div>
    )
  }

  const weeklySchedule = Array.isArray(studyPlan?.weekly_schedule) ? studyPlan.weekly_schedule : []
  const techniques = Array.isArray(studyPlan?.study_technique_recommendations) ? studyPlan.study_technique_recommendations : []
  const alerts = Array.isArray(studyPlan?.workload_alerts) ? studyPlan.workload_alerts : []
  const wellness = Array.isArray(studyPlan?.wellness_reminders) ? studyPlan.wellness_reminders : []
  const summary = studyPlan?.summary

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Study Plan</h2>
          <p className="text-muted-foreground text-sm mt-1">Your optimized weekly schedule and study recommendations.</p>
        </div>

        {/* Summary Stats */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Total Study Hours</p>
              <p className="text-2xl font-bold mt-1" style={{ color: 'hsl(160, 70%, 40%)' }}>{summary?.total_study_hours ?? 0}</p>
            </div>
            <div className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Subjects Covered</p>
              <p className="text-2xl font-bold mt-1" style={{ color: 'hsl(160, 70%, 40%)' }}>{Array.isArray(summary?.subjects_covered) ? summary.subjects_covered.length : 0}</p>
            </div>
            <div className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Entrepreneurial Hrs</p>
              <p className="text-2xl font-bold mt-1" style={{ color: 'hsl(180, 55%, 50%)' }}>{summary?.entrepreneurial_hours ?? 0}</p>
            </div>
            <div className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Alerts</p>
              <p className="text-2xl font-bold mt-1 text-amber-400">{alerts.length}</p>
            </div>
          </div>
        )}

        {/* Balance Assessment */}
        {summary?.balance_assessment && (
          <div className="rounded-xl border border-border p-4 mb-6 flex items-start gap-3 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
            <FiCheck className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'hsl(160, 70%, 40%)' }} />
            <div>
              <p className="text-xs font-medium mb-1" style={{ color: 'hsl(160, 70%, 40%)' }}>Balance Assessment</p>
              <p className="text-sm text-foreground/80">{summary.balance_assessment}</p>
            </div>
          </div>
        )}

        {/* Workload Alerts */}
        {alerts.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <FiAlertTriangle className="w-4 h-4 text-amber-400" />
              Workload Alerts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {alerts.map((alert, i) => (
                <div key={i} className={`rounded-xl border p-4 ${getAlertColor(alert?.alert_level ?? '')}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <FiAlertTriangle className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">{alert?.day ?? 'Unknown'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/20">{alert?.alert_level ?? ''}</span>
                  </div>
                  <p className="text-sm mt-1">{alert?.message ?? ''}</p>
                  {alert?.suggestion && <p className="text-xs mt-2 opacity-80">Suggestion: {alert.suggestion}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Timeline */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <FiCalendar className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
            Weekly Schedule
          </h3>
          <div className="space-y-2">
            {weeklySchedule.map((day, dayIdx) => {
              const isExpanded = expandedDay === (day?.day ?? `day-${dayIdx}`)
              const sessions = Array.isArray(day?.sessions) ? day.sessions : []
              const dayKey = day?.day ?? `day-${dayIdx}`
              return (
                <div key={dayKey} className="rounded-xl border border-border shadow-lg shadow-black/20 overflow-hidden" style={{ background: 'hsl(160, 30%, 6%)' }}>
                  <button
                    onClick={() => setExpandedDay(isExpanded ? null : dayKey)}
                    className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{day?.day ?? 'Unknown'}</span>
                      <span className="text-xs text-muted-foreground">{sessions.length} sessions</span>
                      <div className="flex gap-1">
                        {sessions.map((s, si) => (
                          <div key={si} className={`w-2 h-2 rounded-full ${getSessionDot(s?.type ?? '')}`} />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold" style={{ color: 'hsl(160, 70%, 40%)' }}>{day?.total_hours ?? 0}h</span>
                      {isExpanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-2">
                      {sessions.map((session, si) => (
                        <div key={si} className={`flex items-center gap-3 p-3 rounded-lg border ${getSessionColor(session?.type ?? '')}`}>
                          <div className="flex-shrink-0 w-[100px] text-xs font-mono">
                            {session?.start_time ?? ''} - {session?.end_time ?? ''}
                          </div>
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getSessionDot(session?.type ?? '')}`} />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-medium">{session?.subject ?? ''}</span>
                            {session?.study_technique && (
                              <span className="text-xs ml-2 opacity-70">({session.study_technique})</span>
                            )}
                          </div>
                          <span className="text-[10px] uppercase tracking-wider font-medium opacity-60 flex-shrink-0">{session?.type ?? ''}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mb-6 p-3 rounded-xl border border-border" style={{ background: 'hsl(160, 30%, 6%)' }}>
          <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-emerald-400" /><span className="text-muted-foreground">Study</span></div>
          <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-green-400" /><span className="text-muted-foreground">Break</span></div>
          <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-teal-400" /><span className="text-muted-foreground">Entrepreneurial</span></div>
          <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-sky-400" /><span className="text-muted-foreground">Extracurricular</span></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Study Technique Recommendations */}
          {techniques.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <HiOutlineLightBulb className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
                Study Techniques
              </h3>
              <div className="space-y-3">
                {techniques.map((tech, i) => (
                  <div key={i} className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'hsl(160, 70%, 40%, 0.15)', color: 'hsl(160, 70%, 50%)' }}>{tech?.subject ?? ''}</span>
                    </div>
                    <p className="text-sm font-medium mb-1">{tech?.technique ?? ''}</p>
                    <p className="text-xs text-muted-foreground mb-2">{tech?.details ?? ''}</p>
                    {tech?.rationale && (
                      <p className="text-[11px] text-muted-foreground/70 italic">Rationale: {tech.rationale}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Wellness Reminders + Key Recommendations */}
          <div className="space-y-6">
            {wellness.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <FiHeart className="w-4 h-4" style={{ color: 'hsl(142, 65%, 45%)' }} />
                  Wellness Reminders
                </h3>
                <div className="space-y-3">
                  {wellness.map((w, i) => (
                    <div key={i} className="rounded-xl border border-green-500/20 p-4 bg-green-500/5">
                      <div className="flex items-center gap-2 mb-1">
                        <BiSpa className="w-4 h-4 text-green-400" />
                        <span className="text-xs font-semibold text-green-300">{w?.type ?? ''}</span>
                        <span className="text-[10px] text-green-400/60 ml-auto">{w?.time ?? ''}</span>
                      </div>
                      <p className="text-sm text-green-200/80">{w?.message ?? ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Recommendations */}
            {Array.isArray(summary?.key_recommendations) && summary.key_recommendations.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <FiStar className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
                  Key Recommendations
                </h3>
                <div className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
                  <ul className="space-y-2">
                    {summary.key_recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <FiChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'hsl(160, 70%, 40%)' }} />
                        <span className="text-foreground/80">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Conflict Resolutions */}
            {Array.isArray(summary?.conflict_resolutions) && summary.conflict_resolutions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <FiInfo className="w-4 h-4 text-sky-400" />
                  Conflict Resolutions
                </h3>
                <div className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
                  <ul className="space-y-2">
                    {summary.conflict_resolutions.map((cr, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <FiCheck className="w-4 h-4 flex-shrink-0 mt-0.5 text-sky-400" />
                        <span className="text-foreground/80">{cr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Subjects Covered */}
            {Array.isArray(summary?.subjects_covered) && summary.subjects_covered.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <FiBook className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
                  Subjects Covered
                </h3>
                <div className="flex flex-wrap gap-2">
                  {summary.subjects_covered.map((subj, i) => (
                    <span key={i} className="text-xs font-medium px-3 py-1.5 rounded-full border" style={{ background: 'hsl(160, 70%, 40%, 0.1)', borderColor: 'hsl(160, 70%, 40%, 0.3)', color: 'hsl(160, 70%, 50%)' }}>{subj}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Calendar Sync Status */}
        <div className="mt-6 p-3 rounded-xl border border-border flex items-center gap-2" style={{ background: 'hsl(160, 30%, 6%)' }}>
          <FiCheck className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
          <span className="text-xs text-muted-foreground">Events pushed to Google Calendar</span>
        </div>
      </div>
    </div>
  )
}

function GoalsScreen({
  goals, materials, chatMessages, chatInput, chatLoading,
  setChatInput, onSendChat,
}: {
  goals: Goal[];
  materials: Material[];
  chatMessages: ChatMessage[];
  chatInput: string;
  chatLoading: boolean;
  setChatInput: (v: string) => void;
  onSendChat: () => void;
}) {
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSendChat()
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left panel - Goals & Materials */}
      <div className="w-[40%] border-r border-border overflow-y-auto p-5">
        <div className="mb-5">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <FiTarget className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
            Learning Goals
          </h3>
          {goals.length === 0 ? (
            <div className="text-center py-8">
              <FiTarget className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-xs text-muted-foreground">No goals tracked yet. Use the chat to add goals and track progress.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {goals.map((goal, i) => {
                const progressNum = parseProgressToNumber(goal?.progress ?? '')
                return (
                  <div key={i} className="rounded-xl border border-border p-4 shadow-lg shadow-black/20" style={{ background: 'hsl(160, 30%, 6%)' }}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{goal?.subject ?? 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{goal?.target ?? ''}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ml-2 ${getStatusColor(goal?.status ?? '')}`}>
                        {goal?.status ?? ''}
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className="mb-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] text-muted-foreground">Progress</span>
                        <span className="text-xs font-semibold" style={{ color: 'hsl(160, 70%, 40%)' }}>{goal?.progress ?? '0%'}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, progressNum)}%`, background: 'hsl(160, 70%, 40%)' }} />
                      </div>
                    </div>
                    {/* Deadline */}
                    {goal?.deadline && (
                      <div className="flex items-center gap-1 mb-2">
                        <FiClock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-[10px] text-muted-foreground">Deadline: {goal.deadline}</span>
                      </div>
                    )}
                    {/* Milestones */}
                    {Array.isArray(goal?.milestones) && goal.milestones.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-border/50">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Milestones</p>
                        <ul className="space-y-1">
                          {goal.milestones.map((m, mi) => (
                            <li key={mi} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <div className="w-1 h-1 rounded-full bg-muted-foreground/50 flex-shrink-0" />
                              {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Materials */}
        {materials.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <FiBook className="w-4 h-4" style={{ color: 'hsl(160, 70%, 40%)' }} />
              Study Materials
            </h3>
            <div className="space-y-2">
              {materials.map((mat, i) => (
                <div key={i} className="rounded-lg border border-border p-3" style={{ background: 'hsl(160, 30%, 6%)' }}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-semibold">{mat?.title ?? 'Untitled'}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getStatusColor(mat?.status ?? '')}`}>{mat?.status ?? ''}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>{mat?.subject ?? ''}</span>
                    <span className="opacity-40">|</span>
                    <span>{mat?.type ?? ''}</span>
                  </div>
                  {mat?.notes && <p className="text-[11px] text-muted-foreground/70 mt-1">{mat.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right panel - Chat */}
      <div className="flex-1 flex flex-col">
        <div className="px-5 py-3 border-b border-border flex items-center gap-2" style={{ background: 'hsl(160, 30%, 5%)' }}>
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <h3 className="text-sm font-semibold">Learning Tracker Chat</h3>
          <span className="text-[10px] text-muted-foreground ml-auto">Ask about goals, materials, or progress</span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chatMessages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-sm">
                <FiSend className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground mb-1">Start a conversation with your Learning Tracker</p>
                <p className="text-xs text-muted-foreground/60">Try: &quot;Add a goal for Advanced Calculus to score 90% on the midterm&quot;</p>
              </div>
            </div>
          )}
          {chatMessages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-xl px-4 py-3 ${msg.role === 'user' ? 'rounded-br-sm' : 'rounded-bl-sm border border-border'}`} style={msg.role === 'user' ? { background: 'hsl(160, 70%, 40%)', color: 'white' } : { background: 'hsl(160, 30%, 6%)' }}>
                {msg.role === 'agent' ? (
                  <div className="text-sm">{renderMarkdown(msg.content)}</div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="rounded-xl rounded-bl-sm px-4 py-3 border border-border" style={{ background: 'hsl(160, 30%, 6%)' }}>
                <div className="flex items-center gap-2">
                  <FiLoader className="w-4 h-4 animate-spin" style={{ color: 'hsl(160, 70%, 40%)' }} />
                  <span className="text-xs text-muted-foreground">Thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your goals, add materials, track progress..."
              disabled={chatLoading}
              className="flex-1 px-4 py-2.5 rounded-lg text-sm bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
            />
            <button
              onClick={onSendChat}
              disabled={chatLoading || !chatInput.trim()}
              className="p-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110"
              style={{ background: 'hsl(160, 70%, 40%)', color: 'white' }}
            >
              <FiSend className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// Main Page
// ============================================================

export default function Page() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'dashboard' | 'studyplan' | 'goals'>('dashboard')

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Dashboard inputs
  const [deadlines, setDeadlines] = useState<Deadline[]>([])
  const [extracurriculars, setExtracurriculars] = useState<Extracurricular[]>([])
  const [entrepreneurial, setEntrepreneurial] = useState<Entrepreneurial[]>([])

  // Study Plan (from Manager agent)
  const [studyPlan, setStudyPlan] = useState<StudyPlanData | null>(null)
  const [planLoading, setPlanLoading] = useState(false)
  const [planError, setPlanError] = useState('')

  // Learning Tracker
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [goals, setGoals] = useState<Goal[]>([])
  const [materials, setMaterials] = useState<Material[]>([])

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data toggle effect
  useEffect(() => {
    if (showSample) {
      setDeadlines(SAMPLE_DEADLINES)
      setExtracurriculars(SAMPLE_EXTRACURRICULARS)
      setEntrepreneurial(SAMPLE_ENTREPRENEURIAL)
      setStudyPlan(SAMPLE_STUDY_PLAN)
      setGoals(SAMPLE_GOALS)
      setMaterials(SAMPLE_MATERIALS)
      setChatMessages(SAMPLE_CHAT)
    } else {
      setDeadlines([])
      setExtracurriculars([])
      setEntrepreneurial([])
      setStudyPlan(null)
      setGoals([])
      setMaterials([])
      setChatMessages([])
    }
  }, [showSample])

  // Generate Study Plan
  const handleGeneratePlan = useCallback(async () => {
    if (deadlines.length === 0 && extracurriculars.length === 0 && entrepreneurial.length === 0) return

    setPlanLoading(true)
    setPlanError('')
    setActiveAgentId(STUDY_PLAN_AGENT_ID)

    const message = `Please create an optimized study plan based on the following commitments:

ACADEMIC DEADLINES:
${deadlines.map(d => `- Subject: ${d.subject}, Date: ${d.date}, Prep Hours: ${d.prepHours}, Priority: ${d.priority}`).join('\n')}

EXTRACURRICULAR ACTIVITIES:
${extracurriculars.map(e => `- Activity: ${e.activity}, Schedule: ${e.schedule}, Hours/Week: ${e.hoursPerWeek}`).join('\n')}

ENTREPRENEURIAL COMMITMENTS:
${entrepreneurial.map(e => `- Activity: ${e.activity}, Description: ${e.description}, Hours/Week: ${e.hoursPerWeek}`).join('\n')}

Please analyze workload conflicts, create an optimized weekly study schedule with study technique recommendations, break/wellness reminders, and workload balancing alerts. Also push events to Google Calendar.`

    try {
      const result = await callAIAgent(message, STUDY_PLAN_AGENT_ID)
      if (result.success) {
        let parsed = result.response?.result
        if (typeof parsed === 'string') {
          parsed = parseLLMJson(parsed)
        }
        if (!parsed || (typeof parsed === 'object' && Object.keys(parsed).length === 0)) {
          parsed = parseLLMJson(result.response)
        }
        if (parsed && typeof parsed === 'object' && 'result' in parsed) {
          parsed = parsed?.result || parsed
        }
        setStudyPlan(parsed as StudyPlanData)
        setActiveTab('studyplan')
      } else {
        setPlanError(result.error || 'Failed to generate study plan. Please try again.')
      }
    } catch (error) {
      setPlanError('An unexpected error occurred. Please try again.')
      console.error('Failed to generate plan:', error)
    } finally {
      setPlanLoading(false)
      setActiveAgentId(null)
    }
  }, [deadlines, extracurriculars, entrepreneurial])

  // Chat handler for Learning Tracker
  const handleSendChat = useCallback(async () => {
    if (!chatInput.trim() || chatLoading) return

    const now = new Date().toISOString()
    const userMessage: ChatMessage = {
      role: 'user',
      content: chatInput.trim(),
      timestamp: now,
    }

    setChatMessages(prev => [...prev, userMessage])
    const currentInput = chatInput
    setChatInput('')
    setChatLoading(true)
    setActiveAgentId(LEARNING_TRACKER_AGENT_ID)

    try {
      const result = await callAIAgent(currentInput, LEARNING_TRACKER_AGENT_ID)
      if (result.success) {
        let parsed = result.response?.result
        if (typeof parsed === 'string') {
          parsed = parseLLMJson(parsed)
        }
        if (!parsed || (typeof parsed === 'object' && Object.keys(parsed).length === 0)) {
          parsed = parseLLMJson(result.response)
        }
        if (parsed && typeof parsed === 'object' && 'result' in parsed) {
          parsed = parsed?.result || parsed
        }

        // Update goals if returned
        if (Array.isArray(parsed?.goals) && parsed.goals.length > 0) {
          setGoals(parsed.goals)
        }

        // Update materials if returned
        if (Array.isArray(parsed?.materials) && parsed.materials.length > 0) {
          setMaterials(parsed.materials)
        }

        // Build agent response message
        let agentContent = ''
        if (parsed?.action_taken) agentContent += parsed.action_taken + '\n\n'
        if (parsed?.progress_summary) agentContent += parsed.progress_summary + '\n\n'
        if (parsed?.motivational_message) agentContent += parsed.motivational_message
        if (!agentContent.trim()) {
          agentContent = result.response?.message || JSON.stringify(parsed)
        }

        const agentMessage: ChatMessage = {
          role: 'agent',
          content: agentContent.trim(),
          timestamp: new Date().toISOString(),
        }
        setChatMessages(prev => [...prev, agentMessage])
      } else {
        const errorMessage: ChatMessage = {
          role: 'agent',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
        }
        setChatMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: ChatMessage = {
        role: 'agent',
        content: 'An unexpected error occurred. Please try again.',
        timestamp: new Date().toISOString(),
      }
      setChatMessages(prev => [...prev, errorMessage])
    } finally {
      setChatLoading(false)
      setActiveAgentId(null)
    }
  }, [chatInput, chatLoading])

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex bg-background text-foreground font-sans">
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} activeAgentId={activeAgentId} />

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top bar */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border" style={{ background: 'hsl(160, 30%, 5%)' }}>
            <div>
              <h2 className="text-sm font-semibold">
                {activeTab === 'dashboard' ? 'Dashboard' : activeTab === 'studyplan' ? 'Study Plan' : 'Learning Goals'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <button
                  onClick={() => setShowSample(prev => !prev)}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${showSample ? '' : 'bg-secondary'}`}
                  style={showSample ? { background: 'hsl(160, 70%, 40%)' } : undefined}
                  role="switch"
                  aria-checked={showSample}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${showSample ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </label>
            </div>
          </header>

          {/* Content */}
          {activeTab === 'dashboard' && (
            <DashboardScreen
              deadlines={deadlines}
              setDeadlines={setDeadlines}
              extracurriculars={extracurriculars}
              setExtracurriculars={setExtracurriculars}
              entrepreneurial={entrepreneurial}
              setEntrepreneurial={setEntrepreneurial}
              onGenerate={handleGeneratePlan}
              planLoading={planLoading}
              planError={planError}
            />
          )}

          {activeTab === 'studyplan' && (
            <StudyPlanScreen studyPlan={studyPlan} />
          )}

          {activeTab === 'goals' && (
            <GoalsScreen
              goals={goals}
              materials={materials}
              chatMessages={chatMessages}
              chatInput={chatInput}
              chatLoading={chatLoading}
              setChatInput={setChatInput}
              onSendChat={handleSendChat}
            />
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
