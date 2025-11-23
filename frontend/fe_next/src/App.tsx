// app/page.tsx or components/App.tsx
'use client'

import React from 'react'
import { WalletKitProvider, ConnectButton } from '@mysten/wallet-kit'
import MainKYCComponent from './components/MainKYCComponent'

const App: React.FC = () => {
  return (
    <WalletKitProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">
                  KYC Verification System
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <ConnectButton />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="py-8">
          <MainKYCComponent />
        </main>

        {/* Footer */}
        <footer className="bg-white border-t mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-sm text-gray-500">
              <p>Secure KYC verification powered by Sui blockchain and IPFS</p>
              <div className="mt-2 flex justify-center space-x-6">
                <span>🔒 Decentralized Storage</span>
                <span>⛓️ Blockchain Verified</span>
                <span>🛡️ Privacy Protected</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </WalletKitProvider>
  )
}

export default App