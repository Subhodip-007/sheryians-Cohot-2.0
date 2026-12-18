
import { useState } from "react";
import { Link } from "react-router-dom";

const RegisterForm = ({ handlerSubmit, isSubmitting, isError }) => {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: ""
    });

    return (
        <div className="register-content">
            <div className="register-heading">
                <h1>Create your account</h1>
                <p>Start managing your money smarter.</p>
            </div>

            <form
                className="register-form"
                onSubmit={(e) => handlerSubmit(e, formData)}
            >
                <input
                    type="text"
                    placeholder="Enter username"
                    value={formData.username}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            username: e.target.value
                        })
                    }
                    required
                />

                <input
                    type="email"
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            email: e.target.value
                        })
                    }
                    autoComplete="email"
                    required
                />

                <input
                    type="password"
                    placeholder="Create password"
                    value={formData.password}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            password: e.target.value
                        })
                    }
                    autoComplete="new-password"
                    required
                />

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account..." : "Create account"}
                </button>

                {isError && (
                    <p className="register-error">{isError}</p>
                )}
            </form>

            <div className="register-login">
                <span>Already have an account?</span>
                <Link to="/login">Sign in</Link>
            </div>
        </div>
    );
};

export default RegisterForm;
