'use client'

import { ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { reportListing } from '@/app/items/[id]/actions'

interface ReportButtonProps {
  itemId: string
}

export default function ReportButton({ itemId }: ReportButtonProps) {
  const [showModal, setShowModal] = useState(false)
  const [reported, setReported] = useState(false)

  const handleSubmit = async (formData: FormData) => {
    await reportListing(formData)
    setReported(true)
    setTimeout(() => {
      setShowModal(false)
      setReported(false)
    }, 2000)
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center justify-center flex-1 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition active:scale-[0.98]"
      >
        <ShieldAlert size={18} className="mr-2 text-red-500" />
        Report
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full space-y-4 shadow-2xl">
            {reported ? (
              <div className="text-center py-8">
                <div className="bg-green-100 text-green-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  ✓
                </div>
                <h3 className="text-xl font-bold">Reported</h3>
                <p className="text-gray-500">Thank you for keeping our community safe.</p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-bold">Report Listing</h3>
                <p className="text-sm text-gray-500">Why are you reporting this item?</p>
                <form action={handleSubmit} className="space-y-4">
                  <input type="hidden" name="itemId" value={itemId} />
                  <textarea
                    name="reason"
                    required
                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none h-24"
                    placeholder="E.g., Inappropriate content, not free, etc."
                  />
                  <div className="flex space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-2 text-sm font-semibold text-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-red-500 text-white rounded-xl font-bold"
                    >
                      Submit
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
