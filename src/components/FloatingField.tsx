import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "placeholder"> {
  label: string;
  icon: ReactNode;
  /** When true the input renders as a password with a show/hide toggle */
  passwordToggle?: boolean;
}

/**
 * Input with a floating label, leading icon, and optional show/hide password
 * toggle. Floats the label up when focused or filled. The label is the only
 * placeholder, so it stays visible while typing.
 */
const FloatingField = forwardRef<HTMLInputElement, FloatingFieldProps>(
  ({ label, icon, type = "text", passwordToggle, className, id, value, ...rest }, ref) => {
    const [show, setShow] = useState(false);
    const inputType = passwordToggle ? (show ? "text" : "password") : type;
    const isDate = type === "date";
    const hasValue = value !== undefined && value !== "";

    return (
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        >
          {icon}
        </span>

        <input
          ref={ref}
          id={id}
          type={inputType}
          value={value}
          // Space placeholder enables the :placeholder-shown trick for floating labels.
          placeholder=" "
          className={cn(
            "peer w-full h-14 rounded-md border border-input bg-background text-foreground",
            "pl-10 pr-3 pt-5 pb-1 text-sm",
            "ring-offset-background placeholder:text-transparent",
            "focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            passwordToggle && "pr-11",
            className,
          )}
          {...rest}
        />

        <label
          htmlFor={id}
          className={cn(
            "pointer-events-none absolute left-10 text-muted-foreground transition-all duration-150",
            "top-1/2 -translate-y-1/2 text-sm",
            // Float up when focused, when input has a non-empty value, or for date inputs.
            "peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-primary",
            "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs",
            (hasValue || isDate) && "top-2 translate-y-0 text-xs",
          )}
        >
          {label}
        </label>

        {passwordToggle && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            tabIndex={0}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    );
  },
);
FloatingField.displayName = "FloatingField";

export default FloatingField;
