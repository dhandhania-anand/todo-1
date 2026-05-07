'use server'

import { getAuth } from '@/lib/auth'
import { type FormState, toFieldErrors } from '@/lib/result'
import { revalidatePath } from 'next/cache'
import { ValidationError, Forbidden } from 'payload'
import type { Todo } from '@/payload-types'

type TodoFormValues = Pick<Todo, 'title' | 'description' | 'status' | 'dueDate' | 'category'>

export async function createTodoAction(
  _prevState: FormState<TodoFormValues> | undefined,
  formData: FormData
): Promise<FormState<TodoFormValues>> {
  const { payload, user } = await getAuth()

  const values: TodoFormValues = {
    title: formData.get('title') as string,
    description: (formData.get('description') as string) || null,
    status: (formData.get('status') as Todo['status']) || 'todo',
    dueDate: (formData.get('dueDate') as string) || null,
    category: (formData.get('category') as string) || null,
  }

  try {
    await payload.create({
      collection: 'todos',
      data: {
        title: values.title,
        description: values.description ?? undefined,
        status: values.status as 'todo' | 'in-progress' | 'done',
        dueDate: values.dueDate ?? undefined,
        category: values.category ?? undefined,
      },
      draft: false,
      overrideAccess: true,
      user,
    })
    revalidatePath('/')
    return { fieldErrors: null, success: true }
  } catch (error) {
    if (error instanceof ValidationError) {
      return { values, fieldErrors: toFieldErrors<TodoFormValues>(error), success: false }
    }
    if (error instanceof Forbidden) {
      return { values, fieldErrors: null, error: 'FORBIDDEN', success: false }
    }
    return { values, fieldErrors: null, error: 'INTERNAL_ERROR', success: false }
  }
}

export async function updateTodoStatusAction(id: string, status: 'todo' | 'in-progress' | 'done') {
  const { payload, user } = await getAuth()
  try {
    await payload.update({
      collection: 'todos',
      id,
      data: { status },
      draft: false,
      overrideAccess: true,
      user,
    })
    revalidatePath('/')
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function deleteTodoAction(id: string) {
  const { payload, user } = await getAuth()
  try {
    await payload.delete({
      collection: 'todos',
      id,
      overrideAccess: true,
      user,
    })
    revalidatePath('/')
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function createCategoryAction(
  _prevState: FormState<{ name: string; color: string }> | undefined,
  formData: FormData
): Promise<FormState<{ name: string; color: string }>> {
  const { payload, user } = await getAuth()

  const values = {
    name: formData.get('name') as string,
    color: formData.get('color') as string,
  }

  try {
    await payload.create({
      collection: 'categories',
      data: { name: values.name, color: values.color as 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet' | 'pink' | 'gray' },
      draft: false,
      overrideAccess: true,
      user,
    })
    revalidatePath('/')
    return { fieldErrors: null, success: true }
  } catch (error) {
    if (error instanceof ValidationError) {
      return { values, fieldErrors: toFieldErrors<{ name: string; color: string }>(error), success: false }
    }
    return { values, fieldErrors: null, error: 'INTERNAL_ERROR', success: false }
  }
}
