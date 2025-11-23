// components/MainKYCComponent.tsx

import { useState } from 'react'
import { useWalletKit } from '@mysten/wallet-kit'
import KYCStep1 from './KYCStep1' // Your existing component
import { IPFSService } from '../services/ipfsService'
import { SuiService, PersonalInfo } from '../services/suiService'

// Types
interface KYCState {
  step: number;
  personalInfo: PersonalInfo | null;
  ipfsHash: string | null;
  transactionDigest: string | null;
  isLoading: boolean;
  error: string | null;
}

export default function MainKYCComponent() {
  const { currentAccount, signAndExecuteTransactionBlock } = useWalletKit()
  
  // Initialize services
  const ipfsService = new IPFSService()
  const suiService = new SuiService(
    'https://fullnode.testnet.sui.io:443', // Testnet RPC URL
    'YOUR_DEPLOYED_PACKAGE_ID' // Replace with your actual package ID
  )

  const [kycState, setKycState] = useState<KYCState>({
    step: 1,
    personalInfo: null,
    ipfsHash: null,
    transactionDigest: null,
    isLoading: false,
    error: null,
  })

  // Handle form submission from KYCStep1
  const handlePersonalInfoSubmit = async (personalInfo: PersonalInfo) => {
    if (!currentAccount) {
      setKycState(prev => ({ ...prev, error: 'Please connect your wallet first' }))
      return
    }

    setKycState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null,
      personalInfo 
    }))

    try {
      // Step 1: Upload personal info to IPFS
      console.log('Uploading to IPFS...')
      const ipfsHash = await ipfsService.uploadJSON(personalInfo, `kyc-${currentAccount.address}`)
      
      setKycState(prev => ({ ...prev, ipfsHash }))
      console.log('IPFS Hash:', ipfsHash)

      // Step 2: Store IPFS hash on Sui blockchain
      console.log('Creating KYC profile on Sui...')
      const transactionDigest = await suiService.createKYCProfile(
        personalInfo,
        ipfsHash,
        currentAccount,
        signAndExecuteTransactionBlock
      )

      setKycState(prev => ({ 
        ...prev, 
        transactionDigest,
        step: 2,
        isLoading: false 
      }))

      console.log('Transaction successful:', transactionDigest)
      
    } catch (error: any) {
      console.error('KYC submission error:', error)
      setKycState(prev => ({ 
        ...prev, 
        error: error.message || 'Failed to submit KYC information',
        isLoading: false 
      }))
    }
  }

  // Handle retry
  const handleRetry = () => {
    setKycState({
      step: 1,
      personalInfo: null,
      ipfsHash: null,
      transactionDigest: null,
      isLoading: false,
      error: null,
    })
  }

  if (!currentAccount) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">KYC Verification</h1>
          <p className="text-gray-600">Please connect your Sui wallet to continue with KYC verification</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">KYC Verification</h1>
        <p className="text-gray-600">Secure identity verification using blockchain and IPFS</p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className={`flex items-center ${kycState.step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              kycState.step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Personal Information</span>
          </div>
          
          <div className={`flex items-center ${kycState.step >= 2 ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              kycState.step >= 2 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              2
            </div>
            <span className="ml-2 text-sm font-medium">Verification Complete</span>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {kycState.isLoading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">
            {!kycState.ipfsHash ? 'Uploading to IPFS...' : 'Creating blockchain record...'}
          </p>
          
          {/* Progress details */}
          <div className="mt-4 text-sm text-gray-500">
            {kycState.ipfsHash && (
              <div className="mb-2">
                ✅ Data uploaded to IPFS: {kycState.ipfsHash.substring(0, 10)}...
              </div>
            )}
            {!kycState.transactionDigest && kycState.ipfsHash && (
              <div>⏳ Creating blockchain record...</div>
            )}
          </div>
        </div>
      )}

      {/* Error State */}
      {kycState.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-400">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="mt-1 text-sm text-red-700">{kycState.error}</p>
              <button
                onClick={handleRetry}
                className="mt-3 text-sm font-medium text-red-600 hover:text-red-500"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Personal Information Form */}
      {kycState.step === 1 && !kycState.isLoading && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <KYCStep1 onNext={handlePersonalInfoSubmit} />
        </div>
      )}

      {/* Step 2: Success State */}
      {kycState.step === 2 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-green-400 text-2xl">✅</span>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-medium text-green-800">KYC Verification Submitted Successfully!</h3>
              <p className="mt-2 text-sm text-green-700">
                Your personal information has been securely stored on IPFS and the hash has been recorded on the Sui blockchain.
              </p>
              
              <div className="mt-4 space-y-2 text-sm">
                <div>
                  <strong>IPFS Hash:</strong>{' '}
                  <code className="bg-green-100 px-2 py-1 rounded text-green-800">
                    {kycState.ipfsHash}
                  </code>
                </div>
                <div>
                  <strong>Transaction Digest:</strong>{' '}
                  <code className="bg-green-100 px-2 py-1 rounded text-green-800">
                    {kycState.transactionDigest}
                  </code>
                </div>
              </div>

              <div className="mt-4 flex space-x-4">
                <a
                  href={`https://suiexplorer.com/txblock/${kycState.transactionDigest}?network=testnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-green-600 hover:text-green-500"
                >
                  View on Sui Explorer →
                </a>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${kycState.ipfsHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-green-600 hover:text-green-500"
                >
                  View on IPFS →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connected Wallet Info */}
      <div className="mt-8 text-center text-sm text-gray-500">
        Connected as: {currentAccount.address.substring(0, 8)}...{currentAccount.address.substring(-8)}
      </div>
    </div>
  )
}