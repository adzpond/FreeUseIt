import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import { Search, MapPin, Tag } from 'lucide-react'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; category?: string }>
}) {
  const { query, category } = await searchParams
  const supabase = await createClient()

  let fetchQuery = supabase
    .from('items')
    .select('*')
    .eq('status', 'available')
    .order('created_at', { ascending: false })

  if (query) {
    fetchQuery = fetchQuery.ilike('title', `%${query}%`)
  }

  if (category && category !== 'All') {
    fetchQuery = fetchQuery.eq('category', category)
  }

  const { data: items } = await fetchQuery

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative h-48 md:h-64 rounded-3xl overflow-hidden bg-green-50 flex items-center shadow-inner">
        <div className="absolute inset-0 z-0">
          <Image 
            src="/hero.png" 
            alt="Community Sharing" 
            fill 
            className="object-cover opacity-80 md:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-green-600/40 to-transparent md:bg-opacity-0"></div>
        </div>
        <div className="relative z-10 px-8 max-w-lg">
          <h1 className="text-2xl md:text-3xl font-black text-white md:text-green-900 leading-tight">
            Share More,<br />Waste Less.
          </h1>
          <p className="mt-2 text-white md:text-green-800 font-medium text-sm md:text-base hidden sm:block">
            Join your neighbors in building a sustainable community.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <div className="space-y-4">
        <form action="/" className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            name="query"
            defaultValue={query}
            placeholder="Search for items near you..."
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl shadow-sm border border-gray-100 focus:ring-2 focus:ring-green-500 outline-none transition"
          />
        </form>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {['All', 'Furniture', 'Electronics', 'Clothing', 'Books', 'Tools', 'Other'].map((cat) => (
            <Link
              key={cat}
              href={`/?category=${cat}${query ? `&query=${query}` : ''}`}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition ${
                (category || 'All') === cat
                  ? 'bg-green-600 text-white shadow-md'
                  : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 underline decoration-green-500/30 decoration-4 underline-offset-4">
            {query || (category && category !== 'All') ? 'Search Results' : 'Latest Gifts'}
          </h2>
        </div>

        {!items || items.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-12 text-center space-y-6">
            <div className="w-32 h-32 mx-auto relative">
               <Image src="/empty-state.png" alt="No items" fill className="object-contain" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-900">No items found</h3>
              <p className="text-gray-500 max-w-xs mx-auto text-sm">Try broadening your search or checking a different category.</p>
            </div>
            <Link href="/" className="inline-flex items-center bg-gray-100 text-gray-600 px-8 py-3 rounded-2xl font-bold hover:bg-gray-200 transition">
              Clear All Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {items.map((item) => (
              <Link key={item.id} href={`/items/${item.id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition border border-gray-100">
                <div className="aspect-square relative bg-gray-50">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.title}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-300">No Image</div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-full ${
                      item.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 truncate leading-tight">{item.title}</h3>
                  <div className="flex items-center text-[10px] text-gray-400 mt-2 space-x-2">
                    <span className="flex items-center">
                      <Tag size={10} className="mr-1" />
                      {item.category || 'General'}
                    </span>
                    <span className="flex items-center">
                      <MapPin size={10} className="mr-1" />
                      {item.location || 'Local'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
