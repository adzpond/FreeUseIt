import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import { Recycle, ArrowRight } from 'lucide-react'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { count: karmaCount } = await supabase
    .from('karma')
    .select('*', { count: 'exact', head: true })
    .eq('receiver_id', user.id)

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 text-center space-y-4">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto text-3xl font-bold text-green-600">
          {user.email?.[0].toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{user.email}</h2>
          <div className="flex items-center justify-center space-x-2 mt-1">
            <span className="text-sm text-gray-500">Community Member</span>
            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
            <span className="text-sm font-bold text-yellow-600 flex items-center">
              <span className="mr-1">🎉</span> {karmaCount || 0} Karma
            </span>
          </div>
        </div>
        
        <div className="pt-6">
           <form action={signOut}>
             <button className="w-full py-3 border border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-xl transition">
               Sign Out
             </button>
           </form>
        </div>
      </div>

       <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="font-bold border-b border-gray-50 pb-3">My Activity</h3>
          <Link href="/my-posts" className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition border border-gray-50 text-sm">
             <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                   <Recycle size={18} />
                </div>
                <span className="font-medium">Manage My Listings</span>
             </div>
             <ArrowRight size={16} className="text-gray-300" />
          </Link>
       </div>

      <div className="text-center text-xs text-gray-400">
         Free Use It v1.0.0
      </div>
    </div>
  )
}
