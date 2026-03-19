import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import ChatRoom from '@/components/ChatRoom'

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: { item?: string; to?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch all conversations for the user
  // A conversation is defined by unique combinations of (sender_id, receiver_id, item_id)
  const { data: messages } = await supabase
    .from('messages')
    .select('*, items(title, image_url)')
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  // Group messages by conversation (item_id + other_user_id)
  const conversationsMap = new Map()
  messages?.forEach((msg) => {
    const otherUserId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id
    const key = `${msg.item_id}-${otherUserId}`
    if (!conversationsMap.has(key)) {
      conversationsMap.set(key, {
        item: msg.items,
        itemId: msg.item_id,
        otherUserId,
        lastMessage: msg.content,
        timestamp: msg.created_at,
      })
    }
  })

  const conversations = Array.from(conversationsMap.values())

  const activeItemId = searchParams.item
  const activeToId = searchParams.to

  return (
    <div className="flex h-[calc(100vh-140px)] md:h-[calc(100vh-180px)] bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
      {/* Sidebar - Conversation List */}
      <div className={`w-full md:w-80 border-r border-gray-100 overflow-y-auto ${activeItemId ? 'hidden md:block' : 'block'}`}>
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold">Messages</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {conversations.length === 0 && !activeItemId && (
            <div className="p-8 text-center text-gray-400 text-sm">
              No messages yet
            </div>
          )}
          {conversations.map((conv) => (
            <Link
              key={`${conv.itemId}-${conv.otherUserId}`}
              href={`/messages?item=${conv.itemId}&to=${conv.otherUserId}`}
              className={`flex items-center p-4 hover:bg-gray-50 transition ${
                activeItemId === conv.itemId && activeToId === conv.otherUserId ? 'bg-green-50' : ''
              }`}
            >
              <div className="w-12 h-12 rounded-lg bg-gray-100 relative overflow-hidden flex-shrink-0">
                {conv.item?.image_url ? (
                  <Image src={conv.item.image_url} alt={conv.item.title} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">?</div>
                )}
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{conv.item?.title}</h3>
                <p className="text-sm text-gray-500 truncate">{conv.lastMessage}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col min-w-0 ${!activeItemId ? 'hidden md:flex items-center justify-center bg-gray-50' : 'flex bg-white'}`}>
        {activeItemId && activeToId ? (
          <ChatRoom itemId={activeItemId} otherUserId={activeToId} currentUserId={user.id} />
        ) : (
          <div className="text-center space-y-2">
             <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 mb-4">
               <Image src="/vercel.svg" alt="Select" width={32} height={32} className="opacity-20" />
             </div>
             <p className="font-medium text-gray-900">Select a conversation</p>
             <p className="text-sm text-gray-500">Pick a message from the list or an item to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  )
}
