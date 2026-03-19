import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Tag, Calendar, ShieldAlert, Heart } from 'lucide-react'
import ShareButton from '@/components/ShareButton'
import ReportButton from '@/components/ReportButton'
import { markAsTaken, deleteItem, sendThanks, toggleFavorite } from './actions'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: item } = await supabase
    .from('items')
    .select('title, description, image_url')
    .eq('id', id)
    .single()

  if (!item) return {}

  return {
    title: `${item.title} | Free Use It`,
    description: item.description,
    openGraph: {
      title: item.title,
      description: item.description,
      images: item.image_url ? [item.image_url] : [],
    },
  }
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: item } = await supabase
    .from('items')
    .select('*, profiles(username, full_name)')
    .eq('id', id)
    .single()

  if (!item) {
    notFound()
  }

  const { data: { user } } = await supabase.auth.getUser()
  const isOwner = user?.id === item.user_id

  // Check if item is favorited by current user
  let userFavorite = null
  if (user) {
    const { data } = await supabase
      .from('favorites')
      .select('id')
      .eq('item_id', id)
      .eq('user_id', user.id)
      .single()
    userFavorite = data
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-green-600 transition">
        <ArrowLeft size={16} className="mr-1" />
        Back to Feed
      </Link>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden md:flex">
        {/* Image Section */}
        <div className="md:w-1/2 aspect-square relative bg-gray-100">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.title}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-300">No Image</div>
          )}
          <div className="absolute top-4 right-4 flex space-x-2">
             <form action={toggleFavorite}>
                <input type="hidden" name="itemId" value={item.id} />
                <input type="hidden" name="isFavorite" value={String(!!userFavorite)} />
                <button className={`p-2 rounded-full shadow-md transition transform active:scale-95 ${
                  userFavorite ? 'bg-red-500 text-white' : 'bg-white text-gray-400 hover:text-red-500'
                }`}>
                   <Heart size={20} fill={userFavorite ? 'currentColor' : 'none'} />
                </button>
             </form>
          </div>
          <div className="absolute top-4 left-4">
             <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full shadow-sm ${
                item.status === 'available' ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
              }`}>
                {item.status}
              </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <div className="flex items-center text-xs text-gray-400 font-medium mb-1 uppercase tracking-wider">
                <Tag size={12} className="mr-1" />
                {item.category || 'General'}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 leading-tight">{item.title}</h1>
            </div>

            <div className="flex items-center space-x-3 text-sm text-gray-500 bg-gray-50 p-3 rounded-xl">
              <div className="flex items-center">
                <MapPin size={16} className="mr-1 text-green-500" />
                {item.location || 'Local Area'}
              </div>
              <span>•</span>
              <div className="flex items-center">
                <Calendar size={16} className="mr-1 text-green-500" />
                {new Date(item.created_at).toLocaleDateString()}
              </div>
            </div>

            <div className="prose prose-sm text-gray-600">
              <p className="whitespace-pre-wrap">{item.description}</p>
            </div>
          </div>

          <div className="mt-8 space-y-3">
             {isOwner ? (
                <div className="space-y-3">
                  {item.status === 'available' && (
                    <form action={markAsTaken}>
                      <input type="hidden" name="id" value={item.id} />
                      <button className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition active:scale-[0.98]">
                        Mark as Taken
                      </button>
                    </form>
                  )}
                  <div className="flex gap-2">
                    <Link 
                      href={`/post-item?edit=${item.id}`}
                      className="flex-1 py-3 border border-blue-200 text-blue-600 hover:bg-blue-50 font-bold rounded-xl text-center transition"
                    >
                      Edit Post
                    </Link>
                    <form action={deleteItem} className="flex-1">
                      <input type="hidden" name="id" value={item.id} />
                      <button className="w-full py-3 border border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-xl transition">
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
             ) : (
                <>
                  <Link 
                    href={`/messages?item=${item.id}&to=${item.user_id}`}
                    className="flex items-center justify-center w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition active:scale-[0.98]"
                  >
                    I'm Interested
                  </Link>
                  {item.status === 'taken' && !isOwner && (
                    <form action={sendThanks}>
                      <input type="hidden" name="itemId" value={item.id} />
                      <input type="hidden" name="receiverId" value={item.user_id} />
                      <button className="flex items-center justify-center w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl shadow-lg transition active:scale-[0.98] mt-2">
                        <span className="mr-2">🎉</span> Say Thanks!
                      </button>
                    </form>
                  )}
                  <div className="flex space-x-2">
                    <ShareButton title={item.title} text={item.description} url={typeof window !== 'undefined' ? window.location.href : ''} />
                    <ReportButton itemId={item.id} />
                  </div>
                </>
             )}
          </div>
        </div>
      </div>
      
      <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-start space-x-3">
        <ShieldAlert size={20} className="text-yellow-600 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="text-sm font-bold text-yellow-800">Safety First</h4>
          <p className="text-xs text-yellow-700 mt-0.5">Contact details are masked. Use our internal messaging to coordinate pickups. Never share payment information—everything here is free.</p>
        </div>
      </div>
    </div>
  )
}
