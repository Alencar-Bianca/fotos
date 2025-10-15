import { forwardRef, useState } from "react";
import InputMask from "react-input-mask";

const Input = forwardRef(
  (
    {
      label = "Exemplo de label",
      placeholder = "Ex: Maratona",
      id = "input-id",
      htmlFor = "input-id",
      error,
      maskPhone = false,
      ...rest
    },
    ref
  ) => {
    const [mask, setMask] = useState("(99) 99999-9999");

    if (maskPhone) {
      return (
        <div className="w-full mb-4">
          {label && (
            <label htmlFor={htmlFor} className="text-[#676A71] mb-1.5 block text-sm">
              {label}
            </label>
          )}
          <InputMask
            id={id}
            ref={ref}
            placeholder={placeholder}
            mask={mask}
            onBlur={e => {
              if (e.target.value.replace(/_/g, "").length === 14) {
                setMask("(99) 9999-9999");
              }
            }}
            onFocus={e => {
              if (e.target.value.replace(/_/g, "").length === 14) {
                setMask("(99) 99999-9999");
              }
            }}
            {...rest}
          >
            {inputProps => (
              <input
                {...inputProps}
                type="tel"
                className={`border ${
                  error ? "border-red-500" : "border-[#BDBDBD80]"
                } rounded-md p-3 placeholder:text-[#C4C5C8] text-[#333] w-full outline-amber-300`}
              />
            )}
          </InputMask>
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      );
    }

    return (
      <div className="w-full mb-4">
        {label && (
          <label htmlFor={htmlFor} className="text-[#676A71] mb-1.5 block text-sm">
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          placeholder={placeholder}
          {...rest}
          className={`border ${
            error ? "border-red-500" : "border-[#BDBDBD80]"
          } rounded-md p-3 placeholder:text-[#C4C5C8] text-[#333] w-full outline-amber-300`}
        />
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  }
);

export default Input;
