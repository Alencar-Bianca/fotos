function Button({ href, children, className = "", ...props}){
    return(
        <a href={href}
            className={`rounded-xl py-3 px-5 text-base font-medium transition duration-300 ${className}`}
            {...props}
        >
            {children}
        </a>
    )
}

export default Button;