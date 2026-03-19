import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Tag, Edit, Trash2, CheckCircle, Clock } from 'lucide-react'
import { markAsTaken } from '../items/[id]/actions'
import DeleteItemButton from '@/components/DeleteItemButton'

export default async function MyPostsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: items } = await supabase
    .from('items')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
          <p className="text-gray-500 mt-1">Manage the items you've shared with the community.</p>
        </div>
        <Link 
          href="/post-item"
          className="inline-flex items-center justify-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition active:scale-[0.98]"
        >
          Post New Item
        </Link>
      </div>

      {!items || items.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-gray-100 p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300">
            <Tag size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">No listings yet</h3>
            <p className="text-gray-500">Items you gift will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 items-start shadow-sm hover:shadow-md transition">
              <div className="w-24 h-24 relative rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                {item.image_url ? (
                  <Image src={item.image_url} alt={item.title} fill className="object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-300 text-xs">No Image</div>
                )}
              </div>
              
              <div className="flex-grow min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                    item.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {item.status}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 truncate">{item.title}</h3>
                <div className="flex items-center text-xs text-gray-500 mt-1">
                  <MapPin size={12} className="mr-1 text-green-500" />
                  {item.location}
                </div>
                
                <div className="flex items-center gap-3 mt-4">
                  <Link 
                    href={`/post-item?edit=${item.id}`}
                    className="flex items-center text-xs font-bold text-blue-600 hover:text-blue-700 transition"
                  >
                    <Edit size={14} className="mr-1" />
                    Edit
                  </Link>
                  
                  {item.status === 'available' && (
                    <form action={markAsTaken}>
                       <input type="hidden" name="id" value={item.id} />
                       <button className="flex items-center text-xs font-bold text-green-600 hover:text-green-700 transition">
                         <CheckCircle size={14} className="mr-1" />
                         Done
                       </button>
                    </form>
                  )}

                  <DeleteItemButton id={item.id} />
                  
                  <Link 
                    href={`/items/${item.id}`}
                    className="flex items-center text-xs font-bold text-gray-400 hover:text-gray-600 transition ml-auto"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
