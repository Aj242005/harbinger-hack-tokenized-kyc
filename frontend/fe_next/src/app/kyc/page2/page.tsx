import React from 'react';
import KycLeftPanel from '@/components/kyc/KycLeftPanel';
import KycRightPanelStep2 from '@/components/kyc/KycRightPanelStep2';

const KycPage2: React.FC = () => (
  <div className="flex min-h-screen bg-gray-100 border-2 border-gray-200">
    <div className="flex-1 bg-white border-r-2 border-gray-200 flex flex-col justify-center">
      <KycLeftPanel />
    </div>
    <div className="flex-1 bg-white flex flex-col justify-center">
      <KycRightPanelStep2 />
    </div>
  </div>
);

export default KycPage2; 