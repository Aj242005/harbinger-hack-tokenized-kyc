import React from 'react';

type KycInputProps = {
  label: string;
  required?: boolean;
  placeholder?: string;
  type?: 'text' | 'email' | 'date' | 'select' | 'file';
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
};

const countries = ['India', 'USA', 'UK', 'Canada', 'Australia'];

const KycInput: React.FC<KycInputProps> = ({
  label,
  required,
  placeholder,
  type = 'text',
  value,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <label className="font-medium mb-1">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {type === 'select' ? (
        <div className="relative w-full">
          <select
            required={required}
            value={value}
            onChange={onChange}
            className="w-full appearance-none border border-gray-300 rounded px-3 py-3 pr-10 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">{placeholder}</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none text-sm">
            ▼
          </span>
        </div>
      ) : type === 'file' ? (
        <input
          type="file"
          required={required}
          onChange={onChange}
          className="w-full border border-gray-300 rounded px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          required={required}
          value={value}
          onChange={onChange}
          className="w-full border border-gray-300 rounded px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      )}
    </div>
  );
};

export default KycInput;
