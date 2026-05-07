'use client'

import { useActionState, useEffect, useRef } from 'react'
import Form from 'next/form'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createCategoryAction } from '@/actions/todos.actions'

const COLOR_OPTIONS = [
  { value: 'red', label: 'Red', dot: 'bg-red-400' },
  { value: 'orange', label: 'Orange', dot: 'bg-orange-400' },
  { value: 'yellow', label: 'Yellow', dot: 'bg-yellow-400' },
  { value: 'green', label: 'Green', dot: 'bg-green-400' },
  { value: 'blue', label: 'Blue', dot: 'bg-blue-400' },
  { value: 'violet', label: 'Violet', dot: 'bg-violet-400' },
  { value: 'pink', label: 'Pink', dot: 'bg-pink-400' },
  { value: 'gray', label: 'Gray', dot: 'bg-gray-400' },
]

interface CreateCategoryFormProps {
  onSuccess?: () => void
}

export function CreateCategoryForm({ onSuccess }: CreateCategoryFormProps) {
  const [state, formAction, isPending] = useActionState(createCategoryAction, undefined)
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
        <Label htmlFor="cat-name">Name</Label>
        <Input
          id="cat-name"
          name="name"
          placeholder="e.g. Work, Personal"
          required
          disabled={isPending}
          defaultValue={state?.values?.name ?? ''}
          autoFocus
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cat-color">Color</Label>
        <select
          id="cat-color"
          name="color"
          required
          disabled={isPending}
          defaultValue="blue"
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 font-sans"
        >
          {COLOR_OPTIONS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {state?.error && (
        <p className="text-sm text-destructive">Something went wrong. Please try again.</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Category'}
      </Button>
    </Form>
  )
}
