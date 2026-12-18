
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import RegisterForm from "../components/RegisterForm";
import LoginAnimation from "../components/LoginAnimation";
import LoginBackground from "../components/LoginBackground";

import "../../../shared/styles/auth/Register.scss";

const Register = () => {
    const { registerHandler, isSubmitting, isError } = useAuth();
    const navigate = useNavigate();

    const handlerSubmit = async (e, data) => {
        e.preventDefault();

        try {
            await registerHandler(data);

            navigate("/verify-otp", {
                state: { email: data.email }
            });

        } catch (err) {
            console.error("Registration failed:", err);
        }
    };

    return (
        <main className="register-page">
            <div className="register-bg">
                <LoginBackground />
            </div>

            <section className="register-container">
                <div className="register-left">
                    <div className="register-brand">
                        {/* Brand icon */}
                    </div>

                    <RegisterForm
                        handlerSubmit={handlerSubmit}
                        isSubmitting={isSubmitting}
                        isError={isError}
                    />

                    <footer className="register-footer">
                        <a href="#">Help</a>
                        <a href="#">Terms</a>
                        <a href="#">Privacy</a>
                    </footer>
                </div>

                <div className="register-right">
                    <LoginAnimation />
                </div>
            </section>
        </main>
    );
};

export default Register;
