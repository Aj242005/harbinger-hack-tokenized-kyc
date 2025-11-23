import React from 'react';
// import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

interface ButtonConfig {
  label: string;
  onClick: () => void;
  color: string; // Tailwind color classes
}

interface KycResultProps {
  status: 'success' | 'failed';
  title: string;
  message: string;
  statusText: string;
  issueList?: string[];
  buttons: ButtonConfig[];
  supportText: string;
  bgColor?: string; // Optional background color prop
}

const KycResult: React.FC<KycResultProps> = ({
  status,
  title,
  message,
  statusText,
  issueList = [],
  buttons,
  supportText,
  bgColor = 'bg-green-500', // Default to green if not provided
}) => {
  const isSuccess = status === 'success';
  return (
    <div className={`min-h-screen flex flex-col items-center justify-center ${bgColor}`}>
      <div className="bg-[#1E293B] rounded-xl shadow-lg px-12 py-10 w-full max-w-md flex flex-col items-center">
        <div className="mb-6">
          {isSuccess && (
            <svg width="76" height="76" viewBox="0 0 76 76" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="38" cy="38" r="38" fill="#28A745"/>
              <path d="M24.75 38.6538L32.25 46.1538L51.25 27.1538" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
        <h2 className="text-3xl font-bold text-center text-white mb-2">{title}</h2>
        <p className="text-white text-center mb-6 text-sm">{message}</p>
        <div className={`w-full rounded-full py-2 px-4 mb-6 text-center font-semibold text-white ${isSuccess ? 'bg-green-500' : 'bg-red-600'}`}>
          {statusText}
        </div>
        {issueList.length > 0 && (
          <>
            <h3 className="text-lg font-bold text-white mb-4 text-center">What's Next?</h3>
            <ul className="mb-6 text-white text-left space-y-2 w-full">
              {issueList.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="text-green-300 text-xl">&#10003;</span>
                  <span className="text-base">{item}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="flex flex-col gap-4 w-full mb-4">
          {buttons.map((btn, idx) => (
            <button
              key={idx}
              className={`w-full py-3 rounded-full font-semibold text-lg text-white shadow ${btn.color}`}
              onClick={btn.onClick}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-300 text-center mt-2">{supportText}</p>
      </div>
    </div>
  );
};

export default KycResult; 