'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Recycle, PlusSquare, MessageCircle, User } from 'lucide-react'

const BottomNav = () => {
  const pathname = usePathname()

  const navItems = [
    { name: 'Feed', href: '/', icon: Recycle },
    { name: 'My Posts', href: '/my-posts', icon: Recycle },
    { name: 'Post', href: '/post-item', icon: PlusSquare },
    { name: 'Messages', href: '/messages', icon: MessageCircle },
    { name: 'Profile', href: '/profile', icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe md:hidden z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                isActive ? 'text-green-600' : 'text-gray-500 hover:text-green-500'
              }`}
            >
              <Icon size={24} />
              <span className="text-[10px] mt-1 font-medium">{item.name}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNav
