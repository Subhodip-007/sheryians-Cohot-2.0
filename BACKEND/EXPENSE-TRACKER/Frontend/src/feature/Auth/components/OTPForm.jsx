
import { useRef, useState } from "react";

const OTP_LENGTH = 6;

const OTPForm = ({ handlerSubmit, isSubmitting, isError }) => {
    const [otp, setOtp] = useState("");
    const inputRefs = useRef([]);

    const handleChange = (value, index) => {
        const digit = value.replace(/\D/g, "").slice(-1);

        const updatedOtp = otp.split("");
        updatedOtp[index] = digit;

        const newOtp = updatedOtp.join("").slice(0, OTP_LENGTH);
        setOtp(newOtp);

        if (digit && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();

        const pastedOtp = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, OTP_LENGTH);

        if (!pastedOtp) return;

        setOtp(pastedOtp);

        const nextIndex = Math.min(pastedOtp.length, OTP_LENGTH - 1);
        inputRefs.current[nextIndex]?.focus();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (otp.length !== OTP_LENGTH) return;

        handlerSubmit(otp);
    };

    return (
        <div className="otp-content">

            <div className="otp-heading">
                <h1>Verify your email</h1>
                <p>Enter the 6-digit verification code sent to your email.</p>
            </div>

            <form className="otp-form" onSubmit={handleSubmit}>

                <div className="otp-inputs">
                    {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                        <input
                            key={index}
                            ref={(el) => (inputRefs.current[index] = el)}
                            type="text"
                            inputMode="numeric"
                            autoComplete={index === 0 ? "one-time-code" : "off"}
                            maxLength={1}
                            value={otp[index] || ""}
                            onChange={(e) =>
                                handleChange(e.target.value, index)
                            }
                            onKeyDown={(e) =>
                                handleKeyDown(e, index)
                            }
                            onPaste={handlePaste}
                            aria-label={`OTP digit ${index + 1}`}
                            required
                        />
                    ))}
                </div>

                {isError && (
                    <p className="otp-error" role="alert">
                        {isError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting || otp.length !== OTP_LENGTH}
                >
                    {isSubmitting ? "Verifying..." : "Verify email"}
                </button>

            </form>
        </div>
    );
};

export default OTPForm;
