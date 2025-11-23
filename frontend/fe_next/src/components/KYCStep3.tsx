'use client'

import { useState, useCallback } from 'react'
import { useWalletKit } from '@mysten/wallet-kit'
import { Upload, X } from 'lucide-react'

interface PhotoUpload {
  frontPhoto: File | null
  backPhoto: File | null
}

export default function KYCStep3({
  onNext,
  onBack,
}: {
  onNext: (data: PhotoUpload) => void
  onBack: () => void
}) {
  const { currentAccount } = useWalletKit()
  const [formData, setFormData] = useState<PhotoUpload>({
    frontPhoto: null,
    backPhoto: null,
  })
  const [previews, setPreviews] = useState<{
    front: string | null
    back: string | null
  }>({
    front: null,
    back: null,
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0]
    if (!file) return

    // Update form data
    setFormData((prev) => ({
      ...prev,
      [side === 'front' ? 'frontPhoto' : 'backPhoto']: file,
    }))

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviews((prev) => ({
        ...prev,
        [side]: reader.result as string,
      }))
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = (side: 'front' | 'back') => {
    setFormData((prev) => ({
      ...prev,
      [side === 'front' ? 'frontPhoto' : 'backPhoto']: null,
    }))
    setPreviews((prev) => ({
      ...prev,
      [side]: null,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.frontPhoto && formData.backPhoto) {
      onNext(formData)
    }
  }

  if (!currentAccount) {
    return (
      <div className="text-center">
        <p className="text-gray-600">Please connect your wallet to continue</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Front Photo Upload */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Front Photo</h3>
          <div className="relative">
            {previews.front ? (
              <div className="relative">
                <img
                  src={previews.front}
                  alt="Front ID"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removePhoto('front')}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Click to upload front photo</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'front')}
                />
              </label>
            )}
          </div>
        </div>

        {/* Back Photo Upload */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Back Photo</h3>
          <div className="relative">
            {previews.back ? (
              <div className="relative">
                <img
                  src={previews.back}
                  alt="Back ID"
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removePhoto('back')}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Click to upload back photo</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'back')}
                />
              </label>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button type="button" onClick={onBack} className="btn btn-secondary">
          Back
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!formData.frontPhoto || !formData.backPhoto}
        >
          Next Step
        </button>
      </div>
    </form>
  )
} 