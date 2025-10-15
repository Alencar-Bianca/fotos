import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';

const Search = ({
  placeholder = 'Pesquisar...',
  value = '',
  onChange,
  className = '',
  disabled = false,
}) => {
  const [searchValue, setSearchValue] = useState(value);

  const handleChange = (e) => {
    setSearchValue(e.target.value);
    if (onChange) onChange(e.target.value);
  };

  return (
    <div className={`relative w-full ${className}`}>
      <div className="relative">
        <input
          type="text"
          className={`w-full pl-4 pr-10 py-3 text-left bg-white border rounded-lg transition-all duration-200 ${
            disabled ? 'bg-gray-100 cursor-not-allowed opacity-70' : ''
          } border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-300 outline-none`}
          placeholder={placeholder}
          value={searchValue}
          onChange={handleChange}
          disabled={disabled}
        />
        <FiSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#43484E] text-xl" />
      </div>
    </div>
  );
};

export default Search;