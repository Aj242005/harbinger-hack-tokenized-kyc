'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

interface PersonalInfo {
  fullName: string
  dateOfBirth: string
  country: string
  email: string
}

interface DocumentInfo {
  govIdType: string
  govIdNumber: string
  address: string
}

interface PhotoUpload {
  frontPhoto: File | null
  backPhoto: File | null
}

interface SelfieData {
  selfie: File | null
}

interface KYCData {
  personalInfo: PersonalInfo | null
  documentInfo: DocumentInfo | null
  photoUpload: PhotoUpload | null
  selfieData: SelfieData | null
}

interface KYCContextType {
  kycData: KYCData
  updatePersonalInfo: (data: PersonalInfo) => void
  updateDocumentInfo: (data: DocumentInfo) => void
  updatePhotoUpload: (data: PhotoUpload) => void
  updateSelfieData: (data: SelfieData) => void
  resetKYCData: () => void
}

const KYCContext = createContext<KYCContextType | undefined>(undefined)

export function KYCProvider({ children }: { children: ReactNode }) {
  const [kycData, setKYCData] = useState<KYCData>({
    personalInfo: null,
    documentInfo: null,
    photoUpload: null,
    selfieData: null,
  })

  const updatePersonalInfo = (data: PersonalInfo) => {
    setKYCData((prev) => ({ ...prev, personalInfo: data }))
  }

  const updateDocumentInfo = (data: DocumentInfo) => {
    setKYCData((prev) => ({ ...prev, documentInfo: data }))
  }

  const updatePhotoUpload = (data: PhotoUpload) => {
    setKYCData((prev) => ({ ...prev, photoUpload: data }))
  }

  const updateSelfieData = (data: SelfieData) => {
    setKYCData((prev) => ({ ...prev, selfieData: data }))
  }

  const resetKYCData = () => {
    setKYCData({
      personalInfo: null,
      documentInfo: null,
      photoUpload: null,
      selfieData: null,
    })
  }

  return (
    <KYCContext.Provider
      value={{
        kycData,
        updatePersonalInfo,
        updateDocumentInfo,
        updatePhotoUpload,
        updateSelfieData,
        resetKYCData,
      }}
    >
      {children}
    </KYCContext.Provider>
  )
}

export function useKYC() {
  const context = useContext(KYCContext)
  if (context === undefined) {
    throw new Error('useKYC must be used within a KYCProvider')
  }
  return context
} 