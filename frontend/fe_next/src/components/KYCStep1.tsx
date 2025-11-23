'use client'

import { useState } from 'react'
import { useWalletKit } from '@mysten/wallet-kit'

interface PersonalInfo {
  fullName: string
  dateOfBirth: string
  country: string
  email: string
}

export default function KYCStep1({ onNext }: { onNext: (data: PersonalInfo) => void }) {
  const { currentAccount } = useWalletKit()
  const [formData, setFormData] = useState<PersonalInfo>({
    fullName: '',
    dateOfBirth: '',
    country: '',
    email: '',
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
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
          Full Name
        </label>
        <input
          type="text"
          id="fullName"
          name="fullName"
          required
          className="input mt-1"
          value={formData.fullName}
          onChange={handleChange}
        />
      </div>

      <div>
        <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">
          Date of Birth
        </label>
        <input
          type="date"
          id="dateOfBirth"
          name="dateOfBirth"
          required
          className="input mt-1"
          value={formData.dateOfBirth}
          onChange={handleChange}
        />
      </div>

      <div>
        <label htmlFor="country" className="block text-sm font-medium text-gray-700">
          Country
        </label>
        <select
          id="country"
          name="country"
          required
          className="input mt-1"
          value={formData.country}
          onChange={handleChange}
        >
          <option value="">Select a country</option>
          <option value="US">United States</option>
          <option value="UK">United Kingdom</option>
          <option value="CA">Canada</option>
          {/* Add more countries as needed */}
        </select>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="input mt-1"
          value={formData.email}
          onChange={handleChange}
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary">
          Next Step
        </button>
      </div>
    </form>
  )
} 