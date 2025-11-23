'use client'

import { useState } from 'react'
import { WalletKitProvider, ConnectButton } from '@mysten/wallet-kit'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { KYCProvider } from '@/context/KYCContext'
import KYCStep1 from '@/components/KYCStep1'
import KYCStep2 from '@/components/KYCStep2'
import KYCStep3 from '@/components/KYCStep3'
import KYCStep4 from '@/components/KYCStep4'
import Link from 'next/link'

const queryClient = new QueryClient()

export default function Home() {
  const [step, setStep] = useState(1)

  const handleStep1Complete = () => {
    setStep(2)
  }

  const handleStep2Complete = () => {
    setStep(3)
  }

  const handleStep3Complete = () => {
    setStep(4)
  }

  const handleStep4Complete = () => {
    console.log('KYC process completed')
  }

  const handleBack = () => {
    setStep((prev) => prev - 1)
  }

  return (
    <QueryClientProvider client={queryClient}>
      <WalletKitProvider>
        <KYCProvider>
          <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Sui KYC Verification
                </h1>
                <p className="text-gray-600">
                  Complete your KYC verification securely on the Sui blockchain
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-center items-center mb-6 gap-4">
                  <ConnectButton />
                  {/* 🔗 Face ID Route Link */}
                  <Link href="/faceid">
                    <span className="text-blue-600 underline text-sm cursor-pointer">
                      Go to Face ID Page
                    </span>
                  </Link>
                </div>

                <div className="mt-8">
                  {/* Step progress indicator */}
                  <div className="flex items-center justify-between mb-8">
                    {[1, 2, 3, 4].map((stepNumber) => (
                      <div
                        key={stepNumber}
                        className={`flex items-center ${stepNumber !== 4 ? 'flex-1' : ''}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            stepNumber <= step
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {stepNumber}
                        </div>
                        {stepNumber !== 4 && (
                          <div
                            className={`flex-1 h-1 mx-2 ${
                              stepNumber < step ? 'bg-primary-600' : 'bg-gray-200'
                            }`}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Render step content */}
                  <div className="mt-8">
                    {step === 1 && <KYCStep1 onNext={handleStep1Complete} />}
                    {step === 2 && (
                      <KYCStep2 onNext={handleStep2Complete} onBack={handleBack} />
                    )}
                    {step === 3 && (
                      <KYCStep3 onNext={handleStep3Complete} onBack={handleBack} />
                    )}
                    {step === 4 && (
                      <KYCStep4 onNext={handleStep4Complete} onBack={handleBack} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </KYCProvider>
      </WalletKitProvider>
    </QueryClientProvider>
  )
}
