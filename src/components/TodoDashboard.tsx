'use client'

import { useState } from 'react'
import { Plus, FolderPlus, ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { TodoItem } from '@/components/TodoItem'
import { CreateTodoForm } from '@/components/CreateTodoForm'
import { CreateCategoryForm } from '@/components/CreateCategoryForm'
import type { Todo, Category } from '@/payload-types'

const COLOR_DOT: Record<string, string> = {
  red: 'bg-red-400',
  orange: 'bg-orange-400',
  yellow: 'bg-yellow-400',
  green: 'bg-green-400',
  blue: 'bg-blue-400',
  violet: 'bg-violet-400',
  pink: 'bg-pink-400',
  gray: 'bg-muted-foreground',
}

type StatusFilter = 'all' | 'todo' | 'in-progress' | 'done'

interface TodoDashboardProps {
  todos: (Todo & { category?: Category | null })[]
  categories: Category[]
}

export function TodoDashboard({ todos, categories }: TodoDashboardProps) {
  const [addTodoOpen, setAddTodoOpen] = useState(false)
  const [addCategoryOpen, setAddCategoryOpen] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const filtered = todos.filter((t) => {
    const catMatch = categoryFilter === 'all' || (typeof t.category === 'object' ? t.category?.id : t.category) === categoryFilter
    const statusMatch = statusFilter === 'all' || t.status === statusFilter
    return catMatch && statusMatch
  })

  const counts = {
    all: todos.length,
    todo: todos.filter((t) => t.status === 'todo').length,
    'in-progress': todos.filter((t) => t.status === 'in-progress').length,
    done: todos.filter((t) => t.status === 'done').length,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="font-display font-semibold text-lg text-foreground">Taskly</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAddCategoryOpen(true)}
              className="text-muted-foreground gap-1.5"
            >
              <FolderPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Category</span>
            </Button>
            <Button size="sm" onClick={() => setAddTodoOpen(true)} className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Todo
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Status filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'todo', 'in-progress', 'done'] as StatusFilter[]).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${
                statusFilter === s
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted'
              }`}
            >
              {s === 'all' ? 'All' : s === 'in-progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
              <span className="ml-1.5 text-xs opacity-70">{counts[s]}</span>
            </button>
          ))}
        </div>

        {/* Category filter */}
        {categories.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                categoryFilter === 'all'
                  ? 'bg-secondary text-secondary-foreground border-secondary'
                  : 'bg-card text-muted-foreground border-border hover:bg-muted'
              }`}
            >
              All categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(categoryFilter === cat.id ? 'all' : cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                  categoryFilter === cat.id
                    ? 'bg-secondary text-secondary-foreground border-secondary'
                    : 'bg-card text-muted-foreground border-border hover:bg-muted'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${COLOR_DOT[cat.color ?? 'gray'] ?? COLOR_DOT.gray}`} />
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Todo list */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <ClipboardList className="h-10 w-10 text-muted-foreground/40" />
            <p className="text-muted-foreground">
              {todos.length === 0 ? 'No todos yet. Add your first one!' : 'No todos match the current filters.'}
            </p>
            {todos.length === 0 && (
              <Button size="sm" onClick={() => setAddTodoOpen(true)} className="gap-1.5">
                <Plus className="h-4 w-4" /> Add Todo
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        )}
      </main>

      {/* Add Todo Dialog */}
      <Dialog open={addTodoOpen} onOpenChange={setAddTodoOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogTitle className="font-display font-semibold text-lg">New Todo</DialogTitle>
          <CreateTodoForm categories={categories} onSuccess={() => setAddTodoOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={addCategoryOpen} onOpenChange={setAddCategoryOpen}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="font-display font-semibold text-lg">New Category</DialogTitle>
          <CreateCategoryForm onSuccess={() => setAddCategoryOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
