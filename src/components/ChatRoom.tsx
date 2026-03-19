'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Message {
  id: string
  content: string
  sender_id: string
  receiver_id: string
  item_id: string
  created_at: string
}

export default function ChatRoom({
  itemId,
  otherUserId,
  currentUserId,
}: {
  itemId: string
  otherUserId: string
  currentUserId: string
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('item_id', itemId)
        .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId})`)
        .order('created_at', { ascending: true })

      if (data) setMessages(data)
      setLoading(false)
    }

    fetchMessages()

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat-${itemId}-${currentUserId}-${otherUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `item_id=eq.${itemId}`,
        },
        (payload) => {
          const msg = payload.new as Message
          if (
            (msg.sender_id === currentUserId && msg.receiver_id === otherUserId) ||
            (msg.sender_id === otherUserId && msg.receiver_id === currentUserId)
          ) {
            setMessages((prev) => [...prev, msg])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [itemId, otherUserId, currentUserId, supabase])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    const { error } = await supabase.from('messages').insert({
      content: newMessage,
      item_id: itemId,
      sender_id: currentUserId,
      receiver_id: otherUserId,
    })

    if (!error) {
      setNewMessage('')
    }
  }

  return (
    <div className="flex flex-col h-full w-full">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-100 flex items-center bg-white">
        <Link href="/messages" className="md:hidden mr-3 text-gray-400">
           <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 truncate">Conversation</h3>
          <p className="text-xs text-gray-500">Coordination Chat</p>
        </div>
      </div>

      {/* Messages List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-2 rounded-2xl shadow-sm text-sm ${
                  msg.sender_id === currentUserId
                    ? 'bg-green-600 text-white rounded-tr-none'
                    : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                }`}
              >
                {msg.content}
                <div className={`text-[10px] mt-1 opacity-60 ${msg.sender_id === currentUserId ? 'text-right' : 'text-left'}`}>
                   {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Replies */}
      {!loading && (
        <div className="px-4 py-2 bg-white border-t border-gray-50 flex gap-2 overflow-x-auto scrollbar-hide">
          {['Is this still available?', 'I can pick it up today!', 'Where should we meet?', 'Thank you so much!'].map((text) => (
            <button
              key={text}
              type="button"
              onClick={async () => {
                const { error } = await supabase.from('messages').insert({
                  content: text,
                  item_id: itemId,
                  sender_id: currentUserId,
                  receiver_id: otherUserId,
                })
                if (!error) {
                    // Subscription will handle state update
                }
              }}
              className="px-3 py-1.5 bg-gray-50 hover:bg-green-50 text-gray-600 hover:text-green-700 rounded-full text-xs font-medium border border-gray-100 whitespace-nowrap transition shadow-sm"
            >
              {text}
            </button>
          ))}
        </div>
      )}

      {/* Message Input */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex items-center space-x-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full focus:ring-2 focus:ring-green-500 outline-none transition text-sm"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center hover:bg-green-700 transition disabled:opacity-50 flex-shrink-0"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
