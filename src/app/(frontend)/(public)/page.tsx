import { getAuth } from '@/lib/auth'
import { TodoDashboard } from '@/components/TodoDashboard'
import type { Todo, Category } from '@/payload-types'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Taskly',
  description: 'Your personal todo list',
}

export default async function HomePage() {
  const { payload, user } = await getAuth()

  const [todosResult, categoriesResult] = await Promise.all([
    payload.find({
      collection: 'todos',
      limit: 200,
      depth: 1,
      sort: '-createdAt',
      overrideAccess: true,
      user,
    }),
    payload.find({
      collection: 'categories',
      limit: 100,
      depth: 0,
      sort: 'name',
      overrideAccess: true,
      user,
    }),
  ])

  const todos = todosResult.docs as (Todo & { category?: Category | null })[]
  const categories = categoriesResult.docs as Category[]

  return <TodoDashboard todos={todos} categories={categories} />
}
