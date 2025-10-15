import { useState, useRef, useEffect } from "react";
import { FiChevronDown } from "react-icons/fi";

const Select = ({
  label,
  options = [],
  placeholder = "Selecione",
  value = "",
  onChange,
  className = "",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);
  const [openUpwards, setOpenUpwards] = useState(false);
  const selectRef = useRef(null);

  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    if (disabled) return;

    if (!isOpen) {
      const rect = selectRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;

      const spaceBelow = windowHeight - rect.bottom;
      const dropdownHeight = 240;

      setOpenUpwards(spaceBelow < dropdownHeight);
    }

    setIsOpen(!isOpen);
  };

  const handleSelect = (value) => {
    setSelectedValue(value);
    if (onChange) onChange(value);
    setIsOpen(false);
  };

  const selectedLabel =
    options.find((opt) => opt.value === selectedValue)?.label || placeholder;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="text-[#676A71] mb-1.5 block">
          {label}
        </label>
      )}

      <div ref={selectRef} className="relative">
        <button
          type="button"
          className={`w-full flex items-center justify-between px-4 py-3 text-left bg-white border rounded-lg transition-all duration-200 ${
            isOpen
              ? "border-amber-300 ring-1 ring-amber-300"
              : "border-gray-300 hover:border-gray-400"
          } ${
            disabled
              ? "bg-gray-100 cursor-not-allowed opacity-70"
              : "cursor-pointer"
          }`}
          onClick={toggleDropdown}
          disabled={disabled}
        >
          <span
            className={`truncate ${
              !selectedValue ? "text-gray-500" : "text-gray-800"
            }`}
          >
            {selectedLabel}
          </span>
          <FiChevronDown
            className={`ml-2 text-[#43484E] text-2xl transition-transform duration-200 ${
              isOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            className="absolute z-10 w-full overflow-hidden bg-white border border-[#D6D9DC] rounded-md shadow-lg"
            style={{
              bottom: openUpwards ? "100%" : "auto",
              top: openUpwards ? "auto" : "100%",
            }}
          >
            <ul className="py-1 overflow-auto max-h-60">
              {options.map((option) => (
                <li
                  key={option.value}
                  className={`p-4 cursor-pointer hover:bg-blue-50 ${
                    selectedValue === option.value
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-700"
                  }`}
                  onClick={() => handleSelect(option.value)}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Select;
