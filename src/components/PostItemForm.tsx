'use client'

import React, { useState, useRef } from 'react'
import { Camera, X, Loader2 } from 'lucide-react'
import Image from 'next/image'

interface PostItemFormProps {
  action: (formData: FormData) => Promise<void>
  initialData?: any
}

export default function PostItemForm({ action, initialData }: PostItemFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.image_url || null)
  const [isCompressing, setIsCompressing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const compressedFileRef = useRef<Blob | null>(null)

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsCompressing(true)
    
    // Simple client-side compression using Canvas
    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new (window as any).Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        // Max dimensions
        const MAX_WIDTH = 1200
        const MAX_HEIGHT = 1200

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width
            width = MAX_WIDTH
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height
            height = MAX_HEIGHT
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, width, height)

        canvas.toBlob((blob) => {
          if (blob) {
            compressedFileRef.current = blob
            setImagePreview(URL.createObjectURL(blob))
          }
          setIsCompressing(false)
        }, 'image/jpeg', 0.8)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    // Replace the raw image with our compressed version if it exists
    if (compressedFileRef.current) {
      formData.set('image', compressedFileRef.current, 'image.jpg')
    } else if (!imagePreview && !initialData?.image_url) {
      // No image at all
      formData.delete('image')
    }

    await action(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}
      {initialData?.image_url && <input type="hidden" name="existing_image_url" value={initialData.image_url} />}
      
      <div className="space-y-2">
        <label htmlFor="title" className="block text-sm font-semibold text-gray-700">Item Title</label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={initialData?.title}
          placeholder="What are you gifting?"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="category" className="block text-sm font-semibold text-gray-700">Category</label>
        <select
          id="category"
          name="category"
          defaultValue={initialData?.category || 'Furniture'}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition bg-white"
        >
          <option value="Furniture">Furniture</option>
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Books">Books</option>
          <option value="Tools">Tools</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Photo</label>
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="relative aspect-square w-full max-w-[200px] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition overflow-hidden bg-gray-50"
        >
          {imagePreview ? (
            <>
              <Image src={imagePreview} alt="Preview" fill className="object-cover" />
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setImagePreview(null)
                  compressedFileRef.current = null
                }}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center text-gray-400">
              {isCompressing ? <Loader2 className="animate-spin mb-2" size={24} /> : <Camera className="mb-2" size={24} />}
              <span className="text-xs font-medium">{isCompressing ? 'Processing...' : 'Add Photo'}</span>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*" 
            className="hidden" 
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-semibold text-gray-700">Description</label>
        <textarea
          id="description"
          name="description"
          required
          defaultValue={initialData?.description}
          placeholder="Tell us more about the item, its condition, etc."
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="location" className="block text-sm font-semibold text-gray-700">General Location</label>
        <input
          id="location"
          name="location"
          type="text"
          required
          defaultValue={initialData?.location}
          placeholder="Neighborhood or Zip Code"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
        />
      </div>

      <button
        type="submit"
        disabled={isCompressing}
        className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition transform active:scale-[0.98] disabled:opacity-50"
      >
        {isCompressing ? 'Processing...' : (initialData?.id ? 'Save Changes' : 'Post Item')}
      </button>
    </form>
  )
}
