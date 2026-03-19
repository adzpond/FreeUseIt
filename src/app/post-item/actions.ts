'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createItem(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const id = formData.get('id') as string // Potentially an edit
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const category = formData.get('category') as string
  const location = formData.get('location') as string
  const imageFile = formData.get('image') as File
  const existingImageUrl = formData.get('existing_image_url') as string

  let imageUrl = ''

  if (imageFile && imageFile.size > 0) {
    const fileName = `${user.id}/${Date.now()}-${imageFile.name}`
    const { data, error: uploadError } = await supabase.storage
      .from('item-images')
      .upload(fileName, imageFile)

    if (uploadError) {
      console.error('Upload error:', uploadError)
      redirect('/post-item?error=' + encodeURIComponent('Image upload failed: ' + uploadError.message))
    } else {
      const { data: { publicUrl } } = supabase.storage
        .from('item-images')
        .getPublicUrl(fileName)
      imageUrl = publicUrl
    }
  } else {
    imageUrl = existingImageUrl || ''
  }

  const itemData = {
    title,
    description,
    category,
    location,
    image_url: imageUrl,
    user_id: user.id,
    status: 'available',
  }

  let error;
  if (id) {
    const { error: updateError } = await supabase
      .from('items')
      .update(itemData)
      .eq('id', id)
      .eq('user_id', user.id) // Security check
    error = updateError
  } else {
    const { error: insertError } = await supabase
      .from('items')
      .insert(itemData)
    error = insertError
  }

  if (error) {
    console.error('Insert error:', error)
    redirect('/post-item?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/')
  revalidatePath('/my-posts')
  if (id) revalidatePath(`/items/${id}`)
  redirect(id ? '/my-posts' : '/')
}
