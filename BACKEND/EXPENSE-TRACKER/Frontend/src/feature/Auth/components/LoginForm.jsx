
import { useState } from "react";
import { Link } from "react-router-dom";

const LoginForm = ({handlerSubmit,isSubmitting,isError}) => {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    return (
        <div className="login-content">

            <div className="login-heading">
                <h1>Welcome back!</h1>
                <p>Your money, your flow — all in one place.</p>
            </div>

            {/* Social Login */}
            <div className="social-login">
                {/* Google and Apple buttons will go here */}
            </div>

            <div className="login-divider">
                <span>Or</span>
            </div>

            {/* Login Form */}
            <form className="login-form" onSubmit={(e) => handlerSubmit(e, formData)}>

                <input
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            email: e.target.value
                        })
                    }
                />

                <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            password: e.target.value
                        })
                    }
                />

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Signing in..." : "Sign in"}
                </button>
                {isError && <p className="login-error">{isError}</p>}

            </form>

            <div className="login-signup">
                <span>Don't have an account?</span>
                <Link to="/register">Sign Up</Link>
            </div>

        </div>
    );
};

export default LoginForm;
