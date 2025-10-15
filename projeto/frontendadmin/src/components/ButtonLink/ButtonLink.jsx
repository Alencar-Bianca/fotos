function ButtonLink({ href = "/", children = "", className = "", ...rest }) {
  return (
    <a
      href={href}
      className={`bg-[#206EF6] rounded-md block w-max text-lg text-white transition duration-300 hover:bg-[#1150BE] px-4 py-3 ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
}

export default ButtonLink;
