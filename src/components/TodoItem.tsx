'use client'

import { useTransition } from 'react'
import { Trash2, Calendar, Circle, CircleDot, CircleCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { updateTodoStatusAction, deleteTodoAction } from '@/actions/todos.actions'
import type { Todo, Category } from '@/payload-types'

const COLOR_CLASSES: Record<string, string> = {
  red: 'bg-red-100 text-red-700 border-red-200',
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  violet: 'bg-violet-100 text-violet-700 border-violet-200',
  pink: 'bg-pink-100 text-pink-700 border-pink-200',
  gray: 'bg-muted text-muted-foreground border-border',
}

const STATUS_CYCLE: Record<string, 'todo' | 'in-progress' | 'done'> = {
  todo: 'in-progress',
  'in-progress': 'done',
  done: 'todo',
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'done') return <CircleCheck className="h-5 w-5 text-primary" />
  if (status === 'in-progress') return <CircleDot className="h-5 w-5 text-primary/60" />
  return <Circle className="h-5 w-5 text-muted-foreground" />
}

function formatDueDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null
  const date = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  const due = new Date(date)
  due.setHours(0, 0, 0, 0)

  if (due.getTime() === today.getTime()) return 'Today'
  if (due.getTime() === tomorrow.getTime()) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: due.getFullYear() !== today.getFullYear() ? 'numeric' : undefined })
}

function isDuePast(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dateStr)
  due.setHours(0, 0, 0, 0)
  return due < today
}

interface TodoItemProps {
  todo: Todo & { category?: Category | null }
}

export function TodoItem({ todo }: TodoItemProps) {
  const [isPending, startTransition] = useTransition()

  const handleStatusToggle = () => {
    startTransition(async () => {
      const nextStatus = STATUS_CYCLE[todo.status] ?? 'todo'
      await updateTodoStatusAction(todo.id, nextStatus)
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      await deleteTodoAction(todo.id)
    })
  }

  const category = typeof todo.category === 'object' ? todo.category : null
  const isDone = todo.status === 'done'
  const dueDateStr = formatDueDate(todo.dueDate)
  const overdue = !isDone && isDuePast(todo.dueDate)

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border bg-card transition-opacity ${isPending ? 'opacity-60' : ''}`}>
      <button
        onClick={handleStatusToggle}
        disabled={isPending}
        className="mt-0.5 shrink-0 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
        aria-label={`Mark as ${STATUS_CYCLE[todo.status]}`}
      >
        <StatusIcon status={todo.status} />
      </button>

      <div className="flex-1 min-w-0">
        <p className={`font-medium leading-snug ${isDone ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {todo.title}
        </p>
        {todo.description && (
          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{todo.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {category && (
            <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full border font-medium ${COLOR_CLASSES[category.color ?? 'gray'] ?? COLOR_CLASSES.gray}`}>
              {category.name}
            </span>
          )}
          {dueDateStr && (
            <span className={`inline-flex items-center gap-1 text-xs font-mono ${overdue ? 'text-destructive' : 'text-muted-foreground'}`}>
              <Calendar className="h-3 w-3" />
              {dueDateStr}
            </span>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        disabled={isPending}
        className="shrink-0 h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        aria-label="Delete todo"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}
