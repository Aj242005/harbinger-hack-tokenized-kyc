'use client'

import { useState } from 'react'
import { useWalletKit } from '@mysten/wallet-kit'

interface DocumentInfo {
  govIdType: string
  govIdNumber: string
  address: string
}

export default function KYCStep2({
  onNext,
  onBack,
}: {
  onNext: (data: DocumentInfo) => void
  onBack: () => void
}) {
  const { currentAccount } = useWalletKit()
  const [formData, setFormData] = useState<DocumentInfo>({
    govIdType: '',
    govIdNumber: '',
    address: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onNext(formData)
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
      <div>
        <label htmlFor="govIdType" className="block text-sm font-medium text-gray-700">
          Government ID Type
        </label>
        <select
          id="govIdType"
          name="govIdType"
          required
          className="input mt-1"
          value={formData.govIdType}
          onChange={handleChange}
        >
          <option value="">Select ID type</option>
          <option value="passport">Passport</option>
          <option value="drivers_license">Driver's License</option>
          <option value="national_id">National ID</option>
        </select>
      </div>

      <div>
        <label htmlFor="govIdNumber" className="block text-sm font-medium text-gray-700">
          Government ID Number
        </label>
        <input
          type="text"
          id="govIdNumber"
          name="govIdNumber"
          required
          className="input mt-1"
          value={formData.govIdNumber}
          onChange={handleChange}
        />
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Residential Address
        </label>
        <textarea
          id="address"
          name="address"
          required
          rows={3}
          className="input mt-1"
          value={formData.address}
          onChange={handleChange}
        />
      </div>

      <div className="flex justify-between">
        <button type="button" onClick={onBack} className="btn btn-secondary">
          Back
        </button>
        <button type="submit" className="btn btn-primary">
          Next Step
        </button>
      </div>
    </form>
  )
} 