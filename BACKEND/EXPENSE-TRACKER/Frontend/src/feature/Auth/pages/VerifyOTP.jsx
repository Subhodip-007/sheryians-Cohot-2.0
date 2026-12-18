
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import OTPForm from "../components/OTPForm";

import "../../../shared/styles/auth/VerifyOTP.scss";

const VerifyOTP = () => {
    const { verifyOTPHandler, isSubmitting, isError } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email;

    const handlerSubmit = async (otp) => {
        try {
            await verifyOTPHandler({
                email,
                otp
            });

            navigate("/login", {
                replace: true,
                state: { message: "Email verified successfully. Please sign in." }
            });

        } catch (err) {
            console.error("OTP verification failed:", err);
        }
    };

    if (!email) {
        return (
            <main className="otp-page">
                <div className="otp-message">
                    <h2>Verification session not found</h2>
                    <p>Please register again to receive a verification code.</p>

                    <button onClick={() => navigate("/register", { replace: true })}>
                        Go to registration
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="otp-page">
            <section className="otp-container">
                <OTPForm
                    handlerSubmit={handlerSubmit}
                    isSubmitting={isSubmitting}
                    isError={isError}
                />
            </section>
        </main>
    );
};

export default VerifyOTP;
