import { Recycle } from 'lucide-react'
import { createItem } from './actions'
import { createClient } from '@/lib/supabase/server'
import PostItemForm from '@/components/PostItemForm'

export default async function PostItemPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; edit?: string }>
}) {
  const { error, edit } = await searchParams
  const supabase = await createClient()

  let item = null
  if (edit) {
    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('id', edit)
      .single()
    item = data
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center space-x-3 mb-6">
        <Recycle className="text-green-600" size={32} />
        <h1 className="text-2xl font-bold">{edit ? 'Edit Item' : 'Post an Item'}</h1>
      </div>

      {error && (
        <div className="mb-6 p-4 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}
      
      <PostItemForm action={createItem} initialData={item} />
      
      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-100 rounded-xl">
        <h3 className="text-sm font-bold text-yellow-800 mb-1">Safety First!</h3>
        <p className="text-xs text-yellow-700 leading-relaxed">
          For your safety, always meet in a well-lit, public place. Never share your home address or private phone number in public listings.
        </p>
      </div>
    </div>
  )
}
