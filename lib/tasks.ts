export interface SubTask {
  id: string
  label: string
}

export interface Task {
  id: string
  title: string
  subtitle: string
  color: string
  accent: string
  icon: string
  subs: SubTask[]
}

export const TASKS: Task[] = [
  {
    id: 'ppa',
    title: 'PPA',
    subtitle: 'Marvellous Class',
    color: 'from-violet-500/10 to-purple-500/5',
    accent: 'bg-violet-500',
    icon: 'BookOpen',
    subs: [
      { id: 'ppa_revise', label: 'Revise 1 PPA topic' },
      { id: 'ppa_assign', label: 'Complete 1 PPA assignment' },
    ],
  },
  {
    id: 'lb',
    title: 'LB',
    subtitle: 'Marvellous Class',
    color: 'from-blue-500/10 to-cyan-500/5',
    accent: 'bg-blue-500',
    icon: 'Book',
    subs: [
      { id: 'lb_revise', label: 'Revise 1 LB topic' },
      { id: 'lb_assign', label: 'Complete 1 LB assignment' },
    ],
  },
  {
    id: 'cyber',
    title: 'Cyber Success',
    subtitle: 'Class Revision',
    color: 'from-orange-500/10 to-red-500/5',
    accent: 'bg-orange-500',
    icon: 'Lock',
    subs: [
      { id: 'cyber_revise', label: "Revise today's class content" },
      { id: 'cyber_req', label: 'Complete any class requirements' },
    ],
  },
  {
    id: 'nodejs',
    title: 'Node.js',
    subtitle: 'Piyush Garg',
    color: 'from-green-500/10 to-emerald-500/5',
    accent: 'bg-green-500',
    icon: 'Terminal',
    subs: [
      { id: 'node1', label: 'Lecture 1 watched' },
      { id: 'node2', label: 'Lecture 2 watched' },
    ],
  },
  {
    id: 'js',
    title: 'JavaScript',
    subtitle: 'Akshay Saini',
    color: 'from-yellow-500/10 to-amber-500/5',
    accent: 'bg-yellow-400',
    icon: 'Sparkles',
    subs: [
      { id: 'js1', label: 'Lecture 1 watched + practiced' },
      { id: 'js2', label: 'Lecture 2 watched + practiced' },
    ],
  },
]

export type TaskState = Record<string, boolean>

export function getTodayKey(): string {
  return 'tasks_' + new Date().toISOString().slice(0, 10)
}

export function getStreakKey(): string {
  return 'streak_data'
}

export function isTaskDone(task: Task, state: TaskState): boolean {
  if (!task || !task.subs) return false
  return task.subs.length > 0 && task.subs.every((s) => state && state[s.id])
}

export function countDone(state: TaskState, tasks: Task[] = TASKS): number {
  if (!tasks) return 0
  return tasks.filter((t) => isTaskDone(t, state)).length
}

export interface StreakData {
  count: number
  lastDate: string
  history: string[]
}

export function computeStreak(state: TaskState, existing: StreakData, tasks: Task[] = TASKS): StreakData {
  const currentStreak = existing || { count: 0, lastDate: '', history: [] }
  if (!tasks || tasks.length === 0) return currentStreak
  const allDone = tasks.every((t) => isTaskDone(t, state))
  const today = new Date().toISOString().slice(0, 10)
  if (!allDone) return currentStreak

  if (currentStreak.lastDate === today) return currentStreak

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const newCount = currentStreak.lastDate === yesterday ? currentStreak.count + 1 : 1
  const history = [...(currentStreak.history || []), today].slice(-30)

  return { count: newCount, lastDate: today, history }
}
