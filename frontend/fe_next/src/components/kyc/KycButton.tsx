import React from 'react';

type KycButtonProps = {
  children: React.ReactNode;
  disabled?: boolean;
};

const KycButton: React.FC<KycButtonProps> = ({ children, disabled }) => (
  <button
    type="submit"
    disabled={disabled}
    className="bg-primary-600 text-white rounded-lg py-3 font-semibold text-lg mt-2 cursor-pointer w-full transition disabled:opacity-60 disabled:cursor-not-allowed"
  >
    {children}
  </button>
);

export default KycButton; 