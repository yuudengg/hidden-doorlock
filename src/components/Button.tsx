interface ButtonProps {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const Button = ({
  label,
  onClick,
  type = "button",
  disabled = false,
}: ButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center justify-center rounded-[14px] py-4
        ${disabled ? "bg-white border border-[#d5d1c6] font-bold text-[#8a8f97] cursor-not-allowed" : "bg-brand hover:bg-brand-hover active:bg-brand-active font-bold text-white cursor-pointer"}`}
    >
      <label>{label}</label>
    </button>
  );
};

export default Button;
