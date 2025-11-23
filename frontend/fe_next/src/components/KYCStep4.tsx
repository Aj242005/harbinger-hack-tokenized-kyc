'use client'

import { useState, useRef } from 'react'
import { useWalletKit } from '@mysten/wallet-kit'
import { Camera, Upload, X } from 'lucide-react'

interface SelfieData {
  selfie: File | null
}

export default function KYCStep4({
  onNext,
  onBack,
}: {
  onNext: (data: SelfieData) => void
  onBack: () => void
}) {
  const { currentAccount } = useWalletKit()
  const [formData, setFormData] = useState<SelfieData>({
    selfie: null,
  })
  const [preview, setPreview] = useState<string | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
      }
      setIsCameraActive(true)
    } catch (error) {
      console.error('Error accessing camera:', error)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsCameraActive(false)
  }

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas')
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'selfie.jpg', { type: 'image/jpeg' })
            setFormData({ selfie: file })
            setPreview(URL.createObjectURL(blob))
            stopCamera()
          }
        }, 'image/jpeg')
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFormData({ selfie: file })
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = () => {
    setFormData({ selfie: null })
    setPreview(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.selfie) {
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
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Selfie Verification</h3>
        
        {isCameraActive ? (
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
              <button
                type="button"
                onClick={stopCamera}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={capturePhoto}
                className="btn btn-primary"
              >
                Capture
              </button>
            </div>
          </div>
        ) : preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Selfie"
              className="w-full h-64 object-cover rounded-lg"
            />
            <button
              type="button"
              onClick={removePhoto}
              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={startCamera}
              className="w-full btn btn-primary flex items-center justify-center space-x-2"
            >
              <Camera size={20} />
              <span>Take Photo</span>
            </button>
            <div className="relative">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">Or upload a photo</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button type="button" onClick={onBack} className="btn btn-secondary">
          Back
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!formData.selfie}
        >
          Complete Verification
        </button>
      </div>
    </form>
  )
} 