'use client'

import { useActionState, useEffect, useRef } from 'react'
import Form from 'next/form'
import { Plus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { createTodoAction } from '@/actions/todos.actions'
import type { Category } from '@/payload-types'

interface CreateTodoFormProps {
  categories: Category[]
  onSuccess?: () => void
}

export function CreateTodoForm({ categories, onSuccess }: CreateTodoFormProps) {
  const [state, formAction, isPending] = useActionState(createTodoAction, undefined)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset()
      onSuccess?.()
    }
  }, [state?.success, onSuccess])

  return (
    <Form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          placeholder="What needs to be done?"
          required
          disabled={isPending}
          aria-invalid={!!state?.fieldErrors?.title}
          defaultValue={state?.values?.title ?? ''}
          autoFocus
        />
        {state?.fieldErrors?.title && (
          <p className="text-sm text-destructive">{state.fieldErrors.title[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description <span className="text-muted-foreground font-normal">(optional)</span></Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Add details..."
          rows={2}
          disabled={isPending}
          defaultValue={state?.values?.description ?? ''}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            disabled={isPending}
            defaultValue="todo"
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 font-sans"
          >
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dueDate">Due Date <span className="text-muted-foreground font-normal">(optional)</span></Label>
          <Input
            id="dueDate"
            name="dueDate"
            type="date"
            disabled={isPending}
            defaultValue={state?.values?.dueDate ?? ''}
          />
        </div>
      </div>

      {categories.length > 0 && (
        <div className="space-y-1.5">
          <Label htmlFor="category">Category <span className="text-muted-foreground font-normal">(optional)</span></Label>
          <select
            id="category"
            name="category"
            disabled={isPending}
            defaultValue=""
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 font-sans"
          >
            <option value="">No category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {state?.error && (
        <p className="text-sm text-destructive">Something went wrong. Please try again.</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Plus className="h-4 w-4" />
            Add Todo
          </>
        )}
      </Button>
    </Form>
  )
}
