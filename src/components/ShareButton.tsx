'use client'

import { Share2 } from 'lucide-react'

interface ShareButtonProps {
  title: string
  text: string
  url: string
}

export default function ShareButton({ title, text, url }: ShareButtonProps) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url: url || window.location.href,
        })
      } catch (err) {
        console.error('Error sharing:', err)
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(url || window.location.href)
        alert('Link copied to clipboard!')
      } catch (err) {
        console.error('Could not copy text: ', err)
      }
    }
  }

  return (
    <button
      onClick={handleShare}
      className="flex items-center justify-center flex-1 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition active:scale-[0.98]"
    >
      <Share2 size={18} className="mr-2 text-green-600" />
      Share
    </button>
  )
}
