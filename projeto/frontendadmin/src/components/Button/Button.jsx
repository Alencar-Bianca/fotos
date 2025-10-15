function Button({ type = "button", children = "", className = "", ...rest }) {
  return (
    <button
      type={type}
      className={`bg-[#206EF6] rounded-md block cursor-pointer text-lg text-white transition duration-300 hover:bg-[#1150BE] px-4 py-3 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;
