import React from 'react';
import { ConnectButton } from '@mysten/wallet-kit';

const ConnectWallet: React.FC = () => {
  return (
    <div className="flex justify-center items-center w-full">
      <ConnectButton />
    </div>
  );
};

export default ConnectWallet; 