'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function markAsTaken(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase
    .from('items')
    .update({ status: 'taken' })
    .eq('id', id)

  if (!error) {
    revalidatePath(`/items/${id}`)
    revalidatePath('/')
    revalidatePath('/my-posts')
  }
}

export async function deleteItem(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  // 1. Get the item to find the image path
  const { data: item } = await supabase
    .from('items')
    .select('image_url')
    .eq('id', id)
    .single()

  // 2. Delete from storage if image exists
  if (item?.image_url) {
    const fileName = item.image_url.split('/').pop()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.storage
        .from('item-images')
        .remove([`${user.id}/${fileName}`])
    }
  }

  // 3. Delete from database
  const { error } = await supabase
    .from('items')
    .delete()
    .eq('id', id)

  if (!error) {
    revalidatePath('/')
    revalidatePath('/my-posts')
    redirect('/my-posts')
  }
}

export async function reportListing(formData: FormData) {
  const supabase = await createClient()
  const itemId = formData.get('itemId') as string
  const reason = formData.get('reason') as string

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase.from('reports').insert({
    item_id: itemId,
    reporter_id: user.id,
    reason,
  })

  if (!error) {
    // Maybe handle success state in client component
  }
}
export async function sendThanks(formData: FormData) {
  const supabase = await createClient()
  const itemId = formData.get('itemId') as string
  const receiverId = formData.get('receiverId') as string

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase.from('karma').insert({
    item_id: itemId,
    giver_id: user.id,
    receiver_id: receiverId,
  })

  if (!error) {
    revalidatePath(`/items/${itemId}`)
  }
}
export async function toggleFavorite(formData: FormData) {
  const supabase = await createClient()
  const itemId = formData.get('itemId') as string
  const isFavorite = formData.get('isFavorite') === 'true'

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  if (isFavorite) {
    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('item_id', itemId)
  } else {
    await supabase.from('favorites').insert({
      user_id: user.id,
      item_id: itemId,
    })
  }

  revalidatePath(`/items/${itemId}`)
  revalidatePath('/')
}
