'use client'

import { Trash2 } from 'lucide-react'
import { deleteItem } from '@/app/items/[id]/actions'

export default function DeleteItemButton({ id }: { id: string }) {
  return (
    <form 
      action={deleteItem} 
      onSubmit={(e) => {
        if (!confirm('Are you sure you want to delete this listing?')) {
          e.preventDefault()
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button 
        type="submit"
        className="flex items-center text-xs font-bold text-red-600 hover:text-red-700 transition"
      >
        <Trash2 size={14} className="mr-1" />
        Delete
      </button>
    </form>
  )
}
