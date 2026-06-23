'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import {
  Calendar,
  Activity,
  Settings,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Edit2,
  X,
  Check,
  CheckCircle,
  RefreshCw,
  PlusCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
  Book,
  Lock,
  Terminal,
  Sparkles,
  Code,
  Flame,
  Search,
  Compass,
  TrendingUp,
  Clock,
  Zap,
  ShieldCheck
} from 'lucide-react'

import {
  TASKS,
  type Task,
  type TaskState,
  type StreakData,
  getTodayKey,
  getStreakKey,
  isTaskDone,
  countDone,
  computeStreak,
} from '@/lib/tasks'

const QUOTES = [
  "Consistency beats talent every time.",
  "Placement season — no days off.",
  "You're building something real.",
  "Aaj ka kaam aaj kar.",
  "Skills don't lie on your resume.",
  "Every lecture counts.",
  "One step closer to mastering fullstack. 🚀",
]

const ACCENTS = [
  { id: 'violet', label: 'Violet', color: 'from-violet-500/10 to-purple-500/5', accent: 'bg-violet-500' },
  { id: 'blue', label: 'Blue', color: 'from-blue-500/10 to-cyan-500/5', accent: 'bg-blue-500' },
  { id: 'orange', label: 'Orange', color: 'from-orange-500/10 to-red-500/5', accent: 'bg-orange-500' },
  { id: 'green', label: 'Green', color: 'from-green-500/10 to-emerald-500/5', accent: 'bg-green-500' },
  { id: 'yellow', label: 'Yellow', color: 'from-yellow-500/10 to-amber-500/5', accent: 'bg-yellow-400' },
  { id: 'rose', label: 'Rose', color: 'from-rose-500/10 to-pink-500/5', accent: 'bg-rose-500' },
]

const ICONS = [
  { name: 'BookOpen', desc: 'Study' },
  { name: 'Book', desc: 'Read' },
  { name: 'Lock', desc: 'Security' },
  { name: 'Terminal', desc: 'Coding' },
  { name: 'Sparkles', desc: 'Special' },
  { name: 'Code', desc: 'Dev' },
  { name: 'Flame', desc: 'Focus' },
  { name: 'Activity', desc: 'Practice' },
  { name: 'CheckCircle', desc: 'Task' },
  { name: 'Search', desc: 'Research' },
  { name: 'Award', desc: 'Goal' },
  { name: 'Compass', desc: 'Plan' },
]

function TaskIcon({ name, className, size = 18 }: { name: string; className?: string; size?: number }) {
  const icons: Record<string, any> = {
    BookOpen, Book, Lock, Terminal, Sparkles, Code, Flame, Activity, CheckCircle, Search, Award, Compass
  }
  const IconComponent = icons[name] || Sparkles
  return <IconComponent className={className} size={size} />
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })
}

function getGreeting() {
  const hr = new Date().getHours()
  if (hr < 12) return 'Good Morning'
  if (hr < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function getLast30Days(): string[] {
  const days: string[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

function getLast7Days(): string[] {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

export default function TrackerPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [state, setState] = useState<TaskState>({})
  const [streak, setStreak] = useState<StreakData>({ count: 0, lastDate: '', history: [] })
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({})
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)])
  const [typedSubtext, setTypedSubtext] = useState('')
  
  // Custom Audio, Navigation & Complete animations
  const [completedTaskId, setCompletedTaskId] = useState<string | null>(null)
  const [mute, setMute] = useState(false)
  const [activeTab, setActiveTab] = useState<'today' | 'trends' | 'manage'>('today')
  
  // CRUD Manager views
  const [managerMode, setManagerMode] = useState<'list' | 'create' | 'edit'>('list')
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  
  // CRUD Form fields
  const [formTitle, setFormTitle] = useState('')
  const [formSubtitle, setFormSubtitle] = useState('')
  const [formIcon, setFormIcon] = useState('BookOpen')
  const [formAccent, setFormAccent] = useState('violet')
  const [formSubs, setFormSubs] = useState<string[]>(['', ''])

  useEffect(() => {
    setMounted(true)
    try {
      // Load custom tasks or default
      const savedTasks = localStorage.getItem('custom_tasks')
      if (savedTasks) {
        const parsed = JSON.parse(savedTasks)
        if (Array.isArray(parsed) && parsed.length > 0) {
          const isValid = parsed.every(t => t && typeof t === 'object' && t.id && t.title && Array.isArray(t.subs))
          if (isValid) {
            setTasks(parsed)
          } else {
            setTasks(TASKS)
          }
        } else {
          setTasks(TASKS)
        }
      } else {
        setTasks(TASKS)
      }

      const saved = localStorage.getItem(getTodayKey())
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed === 'object') setState(parsed)
      }

      const savedStreak = localStorage.getItem(getStreakKey())
      if (savedStreak) {
        const parsed = JSON.parse(savedStreak)
        if (parsed && typeof parsed === 'object' && typeof parsed.count === 'number') {
          setStreak(parsed)
        }
      }

      const savedNotes = localStorage.getItem('notes_' + getToday())
      if (savedNotes) {
        const parsed = JSON.parse(savedNotes)
        if (parsed && typeof parsed === 'object') setNotes(parsed)
      }

      const savedMute = localStorage.getItem('tracker_mute')
      if (savedMute) setMute(JSON.parse(savedMute))
    } catch (e) {
      console.error('LocalStorage load failed:', e)
      setTasks(TASKS)
    }
  }, [])

  const saveState = useCallback((s: TaskState) => {
    try { localStorage.setItem(getTodayKey(), JSON.stringify(s)) } catch {}
  }, [])

  const saveNotes = useCallback((n: Record<string, string>) => {
    try { localStorage.setItem('notes_' + getToday(), JSON.stringify(n)) } catch {}
  }, [])

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks)
    try {
      localStorage.setItem('custom_tasks', JSON.stringify(newTasks))
    } catch {}
  }

  // Chime Synthesizer
  const playSound = useCallback(() => {
    if (mute) return
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      
      osc.connect(gain)
      gain.connect(ctx.destination)
      
      osc.type = 'sine'
      // High-pitched Apple chime sound (E5 then A5)
      osc.frequency.setValueAtTime(659.25, ctx.currentTime)
      osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.08)
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
      
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.3)
    } catch (e) {
      console.error('Audio synthesis failed', e)
    }
  }, [mute])

  // Confetti celebration
  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#0A84FF', '#32D74B', '#FF2D55', '#FFFFFF']
      })
    } catch (e) {}
  }, [])

  const toggleSub = (subId: string) => {
    const parentTask = tasks.find(t => t.subs && t.subs.some(s => s.id === subId))
    if (!parentTask) return

    const wasTaskDone = isTaskDone(parentTask, state)
    const next = { ...state, [subId]: !state[subId] }
    setState(next)
    saveState(next)

    const isTaskDoneNow = parentTask.subs && parentTask.subs.every(s => next[s.id])
    
    if (!wasTaskDone && isTaskDoneNow) {
      setCompletedTaskId(parentTask.id)
      playSound()
      setTimeout(() => setCompletedTaskId(null), 500)
    }

    const prevDoneCount = countDone(state, tasks)
    const newDoneCount = countDone(next, tasks)

    if (newDoneCount === tasks.length && tasks.length > 0 && prevDoneCount !== tasks.length) {
      triggerConfetti()
    }

    const newStreak = computeStreak(next, streak, tasks)
    if (newStreak.count !== streak.count || newStreak.lastDate !== streak.lastDate) {
      setStreak(newStreak)
      try { localStorage.setItem(getStreakKey(), JSON.stringify(newStreak)) } catch {}
    }
  }

  const toggleTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task || !task.subs) return

    const wasDone = isTaskDone(task, state)
    const allSubsDone = task.subs.every(s => state[s.id])
    const next = { ...state }
    task.subs.forEach(s => { next[s.id] = !allSubsDone })
    
    setState(next)
    saveState(next)

    const isDoneNow = task.subs.every(s => next[s.id])

    if (!wasDone && isDoneNow) {
      setCompletedTaskId(task.id)
      playSound()
      setTimeout(() => setCompletedTaskId(null), 500)
    }

    const prevDoneCount = countDone(state, tasks)
    const newDoneCount = countDone(next, tasks)

    if (newDoneCount === tasks.length && tasks.length > 0 && prevDoneCount !== tasks.length) {
      triggerConfetti()
    }

    const newStreak = computeStreak(next, streak, tasks)
    if (newStreak.count !== streak.count || newStreak.lastDate !== streak.lastDate) {
      setStreak(newStreak)
      try { localStorage.setItem(getStreakKey(), JSON.stringify(newStreak)) } catch {}
    }
  }

  const toggleExpand = (taskId: string) => {
    setExpandedTaskId(prevId => (prevId === taskId ? null : taskId))
  }

  const resetDay = () => {
    if (confirm('Reset today\'s checklist progress? Streak history will remain intact.')) {
      setState({})
      setNotes({})
      saveState({})
      saveNotes({})
    }
  }

  const updateNote = (taskId: string, val: string) => {
    const next = { ...notes, [taskId]: val }
    setNotes(next)
    saveNotes(next)
  }

  const toggleMute = () => {
    const next = !mute
    setMute(next)
    try { localStorage.setItem('tracker_mute', JSON.stringify(next)) } catch {}
  }

  // Redesign: Apple Metrics & Rings Calculations
  const done = countDone(state || {}, tasks || [])
  const totalCount = tasks ? tasks.length : 0
  const pct = totalCount > 0 ? Math.round((done / totalCount) * 100) : 0
  const allDone = totalCount > 0 && done === totalCount

  const subtextText = allDone 
    ? "You've completed all tasks today!" 
    : totalCount === 0 
      ? "Configure tasks to start tracking today's progress."
      : `You've completed ${done} of ${totalCount} goals today.`

  useEffect(() => {
    let i = 0
    setTypedSubtext('')
    const interval = setInterval(() => {
      setTypedSubtext(subtextText.slice(0, i + 1))
      i++
      if (i >= subtextText.length) {
        clearInterval(interval)
      }
    }, 20)
    return () => clearInterval(interval)
  }, [subtextText])
  
  const today = new Date()
  const days30 = getLast30Days() || []
  const todayStr = getToday()
  const last7Days = getLast7Days()

  // Rings completion ratios
  // Weekly ring: based on count of completed 100% days in the last 7 days
  const completedWeeklyDays = last7Days.filter(day => {
    if (day === todayStr) return allDone
    return streak.history && streak.history.includes(day)
  }).length
  const weeklyPct = Math.round((completedWeeklyDays / 7) * 100)

  // Monthly ring: based on count of completed 100% days in the last 30 days
  const completedMonthlyDays = days30.filter(day => {
    if (day === todayStr) return allDone
    return streak.history && streak.history.includes(day)
  }).length
  const monthlyPct = Math.round((completedMonthlyDays / 30) * 100)

  // Gamification Apple Fitness Medals
  // Level & XP calculations
  const todayTaskXP = done * 20
  const historyXP = (streak.history ? streak.history.length : 0) * 150
  const currentStreakXP = (streak ? streak.count : 0) * 80
  const totalXP = todayTaskXP + historyXP + currentStreakXP
  const currentLevel = Math.floor(totalXP / 350) + 1
  const xpIntoCurrentLevel = totalXP % 350
  const levelProgressPct = Math.round((xpIntoCurrentLevel / 350) * 100)

  // Apple-style metrics
  const consistencyScore = Math.round((completedMonthlyDays / 30) * 100)
  const learningHours = (done * 1.5) + ((streak.history ? streak.history.length : 0) * 2.5)
  const productivityScore = totalCount > 0 ? Math.round((done / totalCount) * 100) : 0

  // SVG Concentric Ring helper dimensions (increased inner sizes slightly to avoid overlays)
  const outerCircumference = 2 * Math.PI * 38   // r=38 (238.76)
  const middleCircumference = 2 * Math.PI * 29  // r=29 (182.21)
  const innerCircumference = 2 * Math.PI * 20   // r=20 (125.66)

  // CRUD commands
  const startCreateTask = () => {
    setEditingTask(null)
    setFormTitle('')
    setFormSubtitle('')
    setFormIcon('BookOpen')
    setFormAccent('violet')
    setFormSubs(['', ''])
    setManagerMode('create')
  }

  const startEditTask = (task: Task) => {
    if (!task) return
    setEditingTask(task)
    setFormTitle(task.title || '')
    setFormSubtitle(task.subtitle || '')
    setFormIcon(task.icon || 'BookOpen')
    const matched = ACCENTS.find(a => a.color === task.color) || ACCENTS[0]
    setFormAccent(matched.id)
    setFormSubs(task.subs ? task.subs.map(s => s.label) : ['', ''])
    setManagerMode('edit')
  }

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Delete this task? All tracking progress will be lost.')) {
      const updated = tasks.filter(t => t.id !== taskId)
      saveTasks(updated)
      
      const target = tasks.find(t => t.id === taskId)
      if (target && target.subs) {
        const nextState = { ...state }
        target.subs.forEach(s => delete nextState[s.id])
        setState(nextState)
        saveState(nextState)
      }
    }
  }

  const handleSaveTask = () => {
    if (!formTitle.trim()) {
      alert('Task title is required!')
      return
    }
    const filteredSubs = formSubs.map(s => s.trim()).filter(s => s !== '')
    if (filteredSubs.length === 0) {
      alert('Please add at least one subtask!')
      return
    }

    const selectedAccent = ACCENTS.find(a => a.id === formAccent) || ACCENTS[0]

    if (editingTask) {
      const updated = tasks.map(t => {
        if (t.id === editingTask.id) {
          return {
            ...t,
            title: formTitle.trim(),
            subtitle: formSubtitle.trim(),
            icon: formIcon,
            color: selectedAccent.color,
            accent: selectedAccent.accent,
            subs: filteredSubs.map((label, idx) => {
              const oldSub = editingTask.subs && editingTask.subs[idx]
              return {
                id: oldSub ? oldSub.id : `sub_${editingTask.id}_${idx}_${Date.now()}`,
                label
              }
            })
          }
        }
        return t
      })
      saveTasks(updated)
    } else {
      const newId = `task_${Date.now()}`
      const newTask: Task = {
        id: newId,
        title: formTitle.trim(),
        subtitle: formSubtitle.trim(),
        icon: formIcon,
        color: selectedAccent.color,
        accent: selectedAccent.accent,
        subs: filteredSubs.map((label, idx) => ({
          id: `sub_${newId}_${idx}`,
          label
        }))
      }
      saveTasks([...tasks, newTask])
    }

    setEditingTask(null)
    setManagerMode('list')
  }

  const handleResetDefaults = () => {
    if (confirm('Reset to preset defaults? Custom items will be deleted.')) {
      saveTasks(TASKS)
      setManagerMode('list')
    }
  }

  const addFormSubInput = () => {
    setFormSubs([...formSubs, ''])
  }

  const removeFormSubInput = (idx: number) => {
    if (formSubs.length <= 1) {
      alert('At least one subtask is required!')
      return
    }
    setFormSubs(formSubs.filter((_, i) => i !== idx))
  }

  const updateFormSubInput = (idx: number, val: string) => {
    setFormSubs(formSubs.map((item, i) => i === idx ? val : item))
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-500 text-sm">
        <RefreshCw className="animate-spin mr-2" size={16} /> Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0D0F1A] text-white flex flex-col font-sans relative antialiased selection:bg-[#7C5CFC]/30 overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#7C5CFC]/8 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="absolute top-[20%] right-[-10%] w-[45%] h-[45%] bg-[#00f2fe]/6 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-[#10B981]/4 rounded-full blur-[130px] pointer-events-none z-0" />
      
      {/* Frosted Glass Header segment */}
      <header className="sticky top-0 w-full bg-[#0D0F1A]/70 backdrop-blur-md border-b border-white/[0.08] z-30 transition-all duration-200">
        <div className="w-full max-w-[92%] lg:max-w-[1300px] mx-auto px-6 py-4 flex justify-between items-center">
          <div className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-[#7C5CFC] bg-clip-text text-transparent font-sora">
            Daily Tracker
          </div>
          <div className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            {([
              { id: 'today', label: 'Today', icon: Calendar },
              { id: 'trends', label: 'Trends', icon: Activity },
              { id: 'manage', label: 'Tasks', icon: Settings },
            ] as const).map(tab => {
              const Icon = tab.icon
              const isTabActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-lg text-xs font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
                    isTabActive
                      ? 'bg-[#7C5CFC]/10 text-[#a58dff] border border-[#7C5CFC]/20'
                      : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {isTabActive && (
                    <motion.div
                      layoutId="activeTabGlow"
                      className="absolute -bottom-1.5 left-4 right-4 h-[2px] bg-[#7C5CFC] rounded-full shadow-[0_0_8px_rgba(124,92,252,0.6)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          {/* Global Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2.5 bg-[#13162A] hover:bg-[#13162A]/80 rounded-xl border border-white/[0.06] text-[#94A3B8] hover:text-white transition-all cursor-pointer shadow-sm"
              title={mute ? "Unmute sound chime" : "Mute sound chime"}
            >
              {mute ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Panel Content with Tab Animation */}
      <main className="flex-1 w-full max-w-[92%] lg:max-w-[1300px] mx-auto px-4 py-4 md:py-6 pb-28 md:pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            
            {/* TAB: TODAY */}
            {activeTab === 'today' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
                
                {/* Left Column: Greeting, Rings, Quote (lg: 5 columns) */}
                <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-8">
                  <div className="flex flex-col gap-1.5 align-start">
                    <div className="flex items-center gap-2 self-start bg-[#7C5CFC]/15 border border-[#7C5CFC]/30 px-3 py-1 rounded-full shadow-[0_0_15px_rgba(124,92,252,0.2)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7C5CFC] animate-pulse" />
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#a58dff] font-sora">
                        Today
                      </span>
                    </div>
                    <span className="text-2xl font-black uppercase tracking-tight text-white mt-1 font-sora">
                      {formatDate(today)}
                    </span>
                    <h1 className="text-3xl md:text-[40px] font-bold tracking-tight mt-3 leading-none bg-gradient-to-r from-[#7C5CFC] via-[#b686ff] to-[#00f2fe] bg-clip-text text-transparent font-sora">
                      {getGreeting()}, Rohan 👋
                    </h1>
                    <p className="text-sm md:text-base text-[#94A3B8] font-medium mt-3 leading-relaxed min-h-[24px]">
                      {typedSubtext}
                    </p>
                  </div>

                  {/* Glowing Circular Progress Ring Card */}
                  <div className="apple-glass p-6 relative overflow-hidden flex flex-col gap-6 bg-[#13162A]/40 border border-white/[0.06]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#7C5CFC]/10 blur-3xl rounded-full pointer-events-none" />
                    
                    <div className="flex flex-col gap-6">
                      {/* Circular Progress Ring */}
                      <div className="relative flex-shrink-0 flex items-center justify-center w-[180px] h-[180px] mx-auto">
                        <svg width="180" height="180" viewBox="0 0 120 120" className="transform -rotate-90">
                          {/* Background Track */}
                          <circle
                            cx="60"
                            cy="60"
                            r="50"
                            fill="none"
                            stroke="rgba(255, 255, 255, 0.02)"
                            strokeWidth="8"
                          />
                          {/* Animated Glowing Ring */}
                          <motion.circle
                            cx="60"
                            cy="60"
                            r="50"
                            fill="none"
                            stroke="#7C5CFC"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={2 * Math.PI * 50}
                            initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                            animate={{ strokeDashoffset: 2 * Math.PI * 50 - (pct / 100) * (2 * Math.PI * 50) }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            style={{ filter: 'drop-shadow(0 0 8px rgba(124, 92, 252, 0.6))' }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-center flex-col items-center justify-center pt-1">
                          <span className="text-3xl font-black text-white tracking-tight leading-none">{pct}%</span>
                          <span className="text-[10px] font-bold text-[#94A3B8] mt-1.5 tracking-widest uppercase">Progress</span>
                        </div>
                      </div>

                      {/* 3 Stat Pills Row */}
                      <div className="grid grid-cols-3 gap-2 border-t border-white/[0.04] pt-4">
                        {[
                          { label: 'Daily', value: `${pct}%`, icon: Zap, color: 'text-[#7C5CFC]', bg: 'bg-[#7C5CFC]/10 border-[#7C5CFC]/20' },
                          { label: 'Weekly', value: `${weeklyPct}%`, icon: TrendingUp, color: 'text-[#10B981]', bg: 'bg-[#10B981]/10 border-[#10B981]/20' },
                          { label: 'Monthly', value: `${monthlyPct}%`, icon: Activity, color: 'text-[#0a84ff]', bg: 'bg-[#0a84ff]/10 border-[#0a84ff]/20' }
                        ].map((pill, i) => {
                          const Icon = pill.icon
                          return (
                            <div key={i} className={`flex items-center gap-1.5 py-1.5 px-2.5 bg-[#13162A] border border-white/[0.06] rounded-full justify-center ${pill.bg}`}>
                              <Icon size={12} className={pill.color} />
                              <div className="flex flex-col items-start leading-none">
                                <span className="text-[11px] font-extrabold text-white leading-none">{pill.value}</span>
                                <span className="text-[7px] font-extrabold text-[#94A3B8] uppercase tracking-wider mt-0.5">{pill.label}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Quote block */}
                  <div className="apple-glass bg-[#13162A]/40 border-l-4 border-l-[#7C5CFC] px-5 py-4 rounded-r-2xl border border-white/[0.06] relative overflow-hidden">
                    <span className="italic font-serif text-[13px] md:text-[14px] text-neutral-200 leading-relaxed block font-lora">
                      "{quote}"
                    </span>
                  </div>

                  {/* 🔥 Streak Counter Card */}
                  <div className="bg-gradient-to-r from-[#FF5E3A] to-[#FF2A68] p-4.5 rounded-2xl flex items-center justify-between shadow-[0_4px_25px_rgba(255,94,58,0.25)] relative overflow-hidden">
                    <div className="absolute inset-0 bg-white/[0.03] pointer-events-none" />
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white/20 rounded-xl flex items-center justify-center text-white">
                        <Flame size={20} className="fill-white animate-pulse" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-white/80 font-mono">Streak Health</span>
                        <span className="text-lg font-extrabold text-white leading-tight">Day {streak ? streak.count : 0} Streak</span>
                      </div>
                    </div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-white bg-black/25 px-2.5 py-1 rounded-lg font-sora">
                      Keep going!
                    </div>
                  </div>
                </div>

                {/* Right Column: Daily Checklist Scrollable (lg: 7 columns) */}
                <div className="lg:col-span-7 flex flex-col gap-4 w-full">
                  
                  {/* Section Title */}
                  <div className="flex items-center justify-between">
                    <h2 className="text-[22px] font-semibold tracking-tight text-white font-sora">Daily Checklist</h2>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#7C5CFC]/15 text-[#9E86FF] border border-[#7C5CFC]/20 shadow-[0_0_10px_rgba(124,92,252,0.1)] font-sora">
                      {done} / {totalCount} done
                    </span>
                  </div>

                  {/* Scrollable checklists list to fit viewport */}
                  <div className="flex flex-col gap-3 lg:max-h-[78vh] lg:overflow-y-auto pr-1.5">
                    {totalCount === 0 ? (
                      <div className="apple-glass p-8 text-center flex flex-col items-center justify-center gap-3 bg-[#13162A]/40 border border-white/[0.06]">
                        <Settings size={28} className="text-[#94A3B8] opacity-40 animate-pulse" />
                        <h3 className="text-base font-bold text-white">No active goals configured</h3>
                        <p className="text-xs text-[#94A3B8] max-w-xs leading-relaxed">
                          Go to the Tasks tab above to configure your targets for today.
                        </p>
                        <button
                          onClick={() => setActiveTab('manage')}
                          className="mt-2 px-4 py-2 bg-white text-black text-xs font-bold rounded-xl hover:bg-neutral-200 transition-all cursor-pointer font-sora"
                        >
                          Set Up Tasks
                        </button>
                      </div>
                    ) : (
                      tasks.map(task => {
                        const isCompleted = isTaskDone(task, state)
                        const completedSubs = task.subs ? task.subs.filter(s => state[s.id]).length : 0
                        const subsLength = task.subs ? task.subs.length : 0
                        const noteOpen = expandedNotes[task.id]
                        const isExpanded = expandedTaskId === task.id
                        const animClass = completedTaskId === task.id ? 'card-completed-anim' : ''

                        return (
                          <div
                            key={task.id}
                            className={`apple-glass apple-glass-hover ${isCompleted ? 'border-[#10B981]/25 bg-gradient-to-r from-[#10B981]/12 to-[#10B981]/4 shadow-[0_0_15px_rgba(16,185,129,0.02)]' : 'bg-[#13162A]'} ${animClass} p-5 pl-6 flex flex-col relative overflow-hidden`}
                          >
                            
                            {/* Vertical Accent Color Indicator Strip */}
                            <div className={`absolute top-0 left-0 bottom-0 w-[4.5px] ${task.accent || 'bg-neutral-500'}`} />

                            {/* Task Card Header Row */}
                            <div
                              className="flex items-center justify-between gap-3 cursor-pointer"
                              onClick={() => toggleExpand(task.id)}
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                {/* Lucide Icon with dark glass shield wrapper */}
                                <div className="p-2.5 rounded-xl bg-white/[0.02] text-neutral-200 border border-white/[0.04] flex items-center justify-center flex-shrink-0">
                                  <TaskIcon name={task.icon || 'Sparkles'} size={18} />
                                </div>
                                <div className="min-w-0">
                                  <h4 className={`text-[16px] font-medium text-white tracking-tight transition-all ${
                                    isCompleted ? 'text-neutral-500 line-through opacity-60' : ''
                                  }`}>
                                    {task.title}
                                  </h4>
                                  <span className="text-xs text-[#94A3B8] font-semibold truncate mt-0.5 block">{task.subtitle}</span>
                                  
                                  {/* Note preview when collapsed */}
                                  {!isExpanded && notes[task.id] && (
                                    <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-[#7C5CFC] font-medium opacity-90 font-sans">
                                      <FileText size={11} className="flex-shrink-0" />
                                      <span className="truncate max-w-[200px] sm:max-w-xs md:max-w-md italic font-sans">
                                        {notes[task.id]}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Chevron and Checkbox indicators */}
                              <div className="flex items-center gap-3 flex-shrink-0">
                                
                                {/* Expanded indicators & Chevron */}
                                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 bg-white/[0.02] border border-white/[0.04] px-2 py-0.5 rounded-lg">
                                  <span>{completedSubs}/{subsLength}</span>
                                  <motion.div
                                    animate={{ rotate: isExpanded ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="flex items-center justify-center"
                                  >
                                    <ChevronDown size={13} className="text-neutral-400" />
                                  </motion.div>
                                </div>

                                {/* Custom Checkbox Circle */}
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  className={`apple-checkbox ${isCompleted ? 'checked' : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    toggleTask(task.id)
                                  }}
                                >
                                  {isCompleted && <Check size={13} className="text-[#0D0F1A] stroke-[3.5]" />}
                                </motion.button>
                              </div>
                            </div>

                            {/* Subtask checklist wrapper with accordion height animation */}
                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-4 pb-2 border-t border-white/[0.05] flex flex-col gap-1.5">
                                    {task.subs && task.subs.map(sub => (
                                      <div
                                        key={sub.id}
                                        className="flex items-center gap-3.5 py-1.5 cursor-pointer select-none group min-h-[40px]"
                                        onClick={() => toggleSub(sub.id)}
                                      >
                                        <div className={`apple-sub-checkbox ${state[sub.id] ? 'checked' : ''} group-active:scale-95`}>
                                          {state[sub.id] && <Check size={11} className="text-[#0D0F1A] stroke-[3.5]" />}
                                        </div>
                                        <span className={`subtask-text ${
                                          state[sub.id] ? 'line-through text-neutral-500 font-medium' : 'text-neutral-200 group-hover:text-white'
                                        }`}>
                                          {sub.label}
                                        </span>
                                      </div>
                                    ))}

                                    {/* Apple note box block */}
                                    <div className="mt-3 pt-3 border-t border-white/[0.05] flex flex-col gap-1.5">
                                      {noteOpen ? (
                                        <div className="flex flex-col gap-2">
                                          <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-neutral-300 uppercase tracking-widest flex items-center gap-1.5">
                                              <FileText size={12} className="text-[#7C5CFC]" /> Notes
                                            </span>
                                            <button
                                              onClick={() => setExpandedNotes(p => ({ ...p, [task.id]: false }))}
                                              className="text-xs font-bold text-white hover:text-white bg-[#7C5CFC] hover:bg-[#7C5CFC]/80 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                            >
                                              Save
                                            </button>
                                          </div>
                                          <textarea
                                            className="apple-note-input"
                                            rows={3}
                                            placeholder={`Add note detail...`}
                                            value={notes[task.id] || ''}
                                            onChange={e => updateNote(task.id, e.target.value)}
                                            autoFocus
                                          />
                                        </div>
                                      ) : (
                                        <button
                                          onClick={() => setExpandedNotes(p => ({ ...p, [task.id]: true }))}
                                          className="text-xs text-neutral-300 hover:text-white flex items-center gap-2 self-start group transition-colors duration-150 py-1.5 px-2 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] rounded-lg cursor-pointer"
                                        >
                                          <FileText size={13} className="text-[#94A3B8] group-hover:text-[#7C5CFC] transition-colors" />
                                          {notes[task.id] ? (
                                            <span className="truncate max-w-xs md:max-w-xl text-neutral-300 italic font-medium">"{notes[task.id]}"</span>
                                          ) : (
                                            <span className="font-semibold text-neutral-400 group-hover:text-white">+ Add task notes</span>
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                          </div>
                        )
                      })
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB: TRENDS */}
            {activeTab === 'trends' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
                
                {/* Left Column: Analytics header & Gamification (lg: 5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-8">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 font-mono">Performance analytics</span>
                    <h1 className="text-4xl font-black tracking-tight text-white mt-1">Trends & Health</h1>
                    <p className="text-neutral-400 text-sm font-semibold mt-2 leading-relaxed">
                      Review your activity consistency and milestones over the past month.
                    </p>
                  </div>

                  {/* Dynamic Gamification Award & XP bar */}
                  <div className="apple-glass p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-[#0a84ff]/5 blur-3xl rounded-full pointer-events-none" />
                    
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-[#0a84ff]/10 text-[#0a84ff] rounded-2xl border border-[#0a84ff]/10">
                          <Award size={24} className="animate-pulse" />
                        </div>
                        <div>
                          <h4 className="text-[17px] font-bold text-white leading-tight">Level {currentLevel} Learner</h4>
                          <span className="text-[11px] text-neutral-400 font-medium">Accumulated {totalXP} XP</span>
                        </div>
                      </div>

                      {/* Progress Bar target to next level */}
                      <div className="w-full flex flex-col gap-1.5">
                        <div className="flex justify-between text-[9px] font-bold text-neutral-500 uppercase tracking-wider">
                          <span>XP Progress</span>
                          <span>{xpIntoCurrentLevel}/350 XP</span>
                        </div>
                        <div className="w-full bg-white/[0.04] h-2 rounded-full overflow-hidden border border-white/[0.02]">
                          <div className="bg-[#0a84ff] h-full rounded-full transition-all duration-500" style={{ width: `${levelProgressPct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Stats, badging, and heatmap (lg: 7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-4 w-full">
                  
                  {/* Health Metrics segments - 4 elegant grid items */}
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Current Streak', value: `${streak ? streak.count : 0} Days`, sub: 'Active days in row', icon: Flame, color: 'text-orange-500' },
                      { label: 'Consistency', value: `${consistencyScore}%`, sub: 'Last 30 days completions', icon: TrendingUp, color: 'text-[#32d74b]' },
                      { label: 'Learning Hours', value: `${learningHours} hrs`, sub: 'Estimated time Watcher', icon: Clock, color: 'text-[#0a84ff]' },
                      { label: 'Productivity', value: `${productivityScore}%`, sub: 'Today goal completion', icon: Zap, color: 'text-yellow-400' },
                    ].map((m, idx) => {
                      const Icon = m.icon
                      return (
                        <div key={idx} className="apple-glass p-4 flex flex-col justify-between min-h-[110px]">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">{m.label}</span>
                            <Icon size={15} className={m.color} />
                          </div>
                          <div className="mt-3">
                            <div className="text-xl font-black text-white leading-none">{m.value}</div>
                            <span className="text-[9px] text-neutral-500 font-bold uppercase mt-1 block tracking-tight">{m.sub}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Achievements Icons list */}
                  <div className="apple-glass p-5">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block mb-3">Unlocked Awards</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { name: 'Consistency Pro', desc: 'Active 10 days in last 30 days', icon: ShieldCheck, unlocked: consistencyScore >= 33 },
                        { name: 'Streak Master', desc: 'Achieve a 7-day streak watcher', icon: Flame, unlocked: streak.count >= 7 },
                        { name: 'Active Learner', desc: 'Log 15+ hours watched', icon: Clock, unlocked: learningHours >= 15 },
                        { name: 'Crusher', desc: '100% daily completed today', icon: Zap, unlocked: allDone },
                      ].map((award, aIdx) => {
                        const AIcon = award.icon
                        return (
                          <div
                            key={aIdx}
                            className={`flex items-center gap-2.5 p-2 px-3 rounded-xl border transition-all ${
                              award.unlocked 
                                ? 'bg-white/[0.02] border-white/[0.04] text-white' 
                                : 'bg-transparent border-dashed border-white/[0.04] text-neutral-600 opacity-40'
                            }`}
                            title={award.desc}
                          >
                            <AIcon size={14} className={award.unlocked ? 'text-yellow-400' : 'text-neutral-600'} />
                            <div className="text-left min-w-0">
                              <div className="text-xs font-bold leading-none truncate">{award.name}</div>
                              <span className="text-[8px] font-bold uppercase text-neutral-500 tracking-tight mt-0.5 block">{award.unlocked ? 'Unlocked' : 'Locked'}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* 30-Day Activity Heatmap grid card */}
                  <div className="apple-glass p-5">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">30-Day Completion history</span>
                      <span className="text-xs text-neutral-400 font-semibold">{completedMonthlyDays} days completed</span>
                    </div>
                    <div className="grid grid-cols-10 gap-3">
                      {days30.map(day => {
                        const isActive = streak.history && streak.history.includes(day)
                        const isCurrent = day === todayStr
                        return (
                          <div
                            key={day}
                            title={day}
                            className={`apple-heatmap-day aspect-square w-full ${isActive ? 'active' : ''} ${isCurrent ? 'today' : ''}`}
                          />
                        )
                      })}
                    </div>
                    <div className="flex justify-between mt-3 text-[10px] font-bold text-neutral-600 uppercase">
                      <span>30 Days Ago</span>
                      <span>Today</span>
                    </div>
                  </div>

                  {/* Reset Progress trigger */}
                  <button
                    onClick={resetDay}
                    className="py-3.5 bg-[#111] hover:bg-neutral-900 border border-white/[0.03] hover:border-white/[0.06] text-xs font-bold text-neutral-400 hover:text-white rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
                  >
                    <RefreshCw size={13} />
                    Reset Today's Completion Check
                  </button>
                </div>

              </div>
            )}

            {/* TAB: MANAGE */}
            {activeTab === 'manage' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
                
                {/* Left Column: Settings header & action buttons (lg: 5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-8">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 font-mono">Settings Panel</span>
                    <h1 className="text-4xl font-black tracking-tight text-white mt-1">Configure Goals</h1>
                    <p className="text-neutral-400 text-sm font-semibold mt-2 leading-relaxed">
                      Add, modify or delete the daily goals tracked on your dashboard.
                    </p>
                  </div>

                  {managerMode === 'list' && (
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={startCreateTask}
                        className="py-3.5 bg-white text-black hover:bg-neutral-200 text-xs font-bold rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                      >
                        <PlusCircle size={15} className="stroke-[3]" /> Add Custom Goal
                      </button>

                      <button
                        onClick={handleResetDefaults}
                        className="py-2.5 border border-dashed border-white/[0.08] hover:bg-white/[0.02] text-xs font-semibold text-neutral-500 hover:text-white rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Reset preset default tasks list
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Column: Tasks CRUD list or Editor (lg: 7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-4 w-full">
                  
                  {managerMode === 'list' && (
                    <div className="flex flex-col gap-2 lg:max-h-[70vh] lg:overflow-y-auto pr-1">
                      <div className="text-[10px] font-bold text-neutral-400 tracking-wider uppercase mb-1">
                        Current Tracked Goals ({tasks ? tasks.length : 0})
                      </div>

                      {tasks.length === 0 ? (
                        <div className="apple-glass p-8 text-center text-xs text-neutral-400 italic">
                          No custom goals configured. Create a goal above or reset defaults.
                        </div>
                      ) : (
                        tasks.map((task, idx) => (
                          <div key={task.id} className="p-3.5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.03] rounded-2xl flex items-center justify-between gap-3 transition-colors">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-xs text-neutral-500 font-mono font-bold">#{idx + 1}</span>
                              <div className="p-1.5 rounded-lg bg-white/[0.03] text-neutral-300">
                                <TaskIcon name={task.icon || 'Sparkles'} size={15} />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-white truncate">{task.title}</h4>
                                <p className="text-[10px] text-neutral-400 truncate mt-0.5">{task.subs ? task.subs.length : 0} subtasks list</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditTask(task)}
                                className="p-2 bg-white/[0.02] hover:bg-[#0a84ff]/10 border border-white/[0.03] text-neutral-400 hover:text-[#0a84ff] rounded-xl transition-all cursor-pointer"
                                title="Edit Goal Details"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-2 bg-white/[0.02] hover:bg-[#ff2d55]/10 border border-white/[0.03] text-neutral-400 hover:text-[#ff2d55] rounded-xl transition-all cursor-pointer"
                                title="Delete Goal"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Form fields for Creating/Editing */}
                  {(managerMode === 'create' || managerMode === 'edit') && (
                    <div className="apple-glass p-5 flex flex-col gap-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1">
                        <Settings size={15} className="text-[#0a84ff]" />
                        {managerMode === 'edit' ? 'Edit Tracked Goal' : 'Create Custom Goal'}
                      </h3>

                      {/* Meta Fields */}
                      <div className="flex flex-col gap-3">
                        
                        {/* Title */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Goal Title</label>
                          <input
                            type="text"
                            placeholder="e.g. watch watch WATCH watches watched Watching watchings watchlist"
                            className="apple-note-input"
                            value={formTitle}
                            onChange={e => setFormTitle(e.target.value)}
                          />
                        </div>

                        {/* Subtitle */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Lecturer / Subtitle detail</label>
                          <input
                            type="text"
                            placeholder="e.g. Watched Watching watchings watchlist watcher watchlist"
                            className="apple-note-input"
                            value={formSubtitle}
                            onChange={e => setFormSubtitle(e.target.value)}
                          />
                        </div>

                        {/* Accent colors */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Theme Color Accent</label>
                          <div className="grid grid-cols-6 gap-2">
                            {ACCENTS.map(acc => {
                              const isSelected = formAccent === acc.id
                              return (
                                <button
                                  key={acc.id}
                                  type="button"
                                  onClick={() => setFormAccent(acc.id)}
                                  className={`h-8 rounded-xl border flex items-center justify-center cursor-pointer transition-all ${
                                    isSelected 
                                      ? 'border-[#0a84ff] bg-white/[0.05]' 
                                      : 'border-white/[0.03] bg-[#111] hover:border-white/[0.06]'
                                  }`}
                                >
                                  <div className={`w-3 h-3 rounded-full ${acc.accent}`} />
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Icon grids */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Icon Indicator</label>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-white/[0.01] p-2 rounded-xl border border-white/[0.02]">
                            {ICONS.map(ic => {
                              const isSelected = formIcon === ic.name
                              return (
                                <button
                                  key={ic.name}
                                  type="button"
                                  onClick={() => setFormIcon(ic.name)}
                                  className={`py-2 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                                    isSelected 
                                      ? 'border-[#0a84ff] bg-white/[0.05] text-[#0a84ff]' 
                                      : 'border-white/[0.02] bg-[#111] hover:border-white/[0.06] text-neutral-400'
                                  }`}
                                >
                                  <TaskIcon name={ic.name} size={15} />
                                  <span className="text-[8px] font-bold uppercase tracking-tight leading-none mt-0.5">{ic.desc}</span>
                                </button>
                              )
                            })}
                          </div>
                        </div>

                      </div>

                      {/* Subtasks listing */}
                      <div className="flex flex-col gap-3 pt-3 border-t border-white/[0.03]">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                            Goal checklist items
                          </label>
                          <button
                            type="button"
                            onClick={addFormSubInput}
                            className="text-[10px] font-bold text-[#32d74b] hover:text-green-300 flex items-center gap-1 cursor-pointer"
                          >
                            <Plus size={11} className="stroke-[3]" /> Add Subtask
                          </button>
                        </div>

                        <div className="flex flex-col gap-2">
                          {formSubs.map((sub, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-[11px] font-mono text-neutral-500 font-bold w-4 flex-shrink-0">
                                {idx + 1}
                              </span>
                              <input
                                type="text"
                                placeholder="e.g. watched WATCH watchings watchlist"
                                className="apple-note-input flex-1 py-2 text-xs"
                                value={sub}
                                onChange={e => updateFormSubInput(idx, e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={() => removeFormSubInput(idx)}
                                className="p-2 bg-white/[0.02] hover:bg-[#ff2d55]/10 text-neutral-500 hover:text-[#ff2d55] rounded-xl border border-white/[0.02] transition-all cursor-pointer"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Saving Actions */}
                      <div className="flex gap-2 mt-2 pt-4 border-t border-white/[0.03]">
                        <button
                          type="button"
                          onClick={handleSaveTask}
                          className="flex-1 py-3 bg-white text-black hover:bg-neutral-200 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md"
                        >
                          Save Settings
                        </button>
                        <button
                          type="button"
                          onClick={() => setManagerMode('list')}
                          className="px-4 py-3 bg-[#111] hover:bg-white/[0.03] border border-white/[0.03] text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
                        >
                          Back
                        </button>
                      </div>

                    </div>
                  )}

                </div>

              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile iOS Bottom Navigation Bar */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-t border-white/[0.04] flex items-center justify-around z-50 safe-bottom">
        {[
          { id: 'today', label: 'Today', icon: Calendar },
          { id: 'trends', label: 'Trends', icon: Activity },
          { id: 'manage', label: 'Tasks', icon: Settings },
        ].map(item => {
          const Icon = item.icon
          const isTabActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className="flex flex-col items-center justify-center w-20 h-12 gap-1 cursor-pointer"
            >
              <Icon size={18} className={isTabActive ? 'text-[#0a84ff]' : 'text-neutral-500'} />
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isTabActive ? 'text-[#0a84ff]' : 'text-neutral-500'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </footer>

    </div>
  )
}
