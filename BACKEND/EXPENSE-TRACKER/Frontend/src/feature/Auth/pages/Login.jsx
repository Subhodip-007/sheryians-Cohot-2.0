import { useNavigate } from "react-router-dom";
import "../../../shared/styles/auth/Login.scss";

import LoginAnimation from "../components/LoginAnimation";
import LoginBackground from "../components/LoginBackground";
import LoginForm from "../components/LoginForm";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const {loginHandler,isSubmitting,isError} = useAuth()
  const navigate = useNavigate()
  const handlerSubmit = async (e,data)=>{
    e.preventDefault()
    try{
      await loginHandler(data);
      navigate("/dashboard",{replace:true})
    }catch(err){
      console.error("Login failed:", err);
    }
  }
    return (
        <main className="login-page">
            <div className="login-bg">
               <LoginBackground />
            </div>

            <section className="login-container">
                {/* LEFT PANEL */}
                <div className="login-left">
                    <div className="login-brand">
                        {/* Brand icon */}
                    </div>

                    <LoginForm handlerSubmit={handlerSubmit} isSubmitting={isSubmitting} isError={isError} />

                    <footer className="login-footer">
                        <a href="#">Help</a>
                        <a href="#">Terms</a>
                        <a href="#">Privacy</a>
                    </footer>
                </div>

                {/* RIGHT PANEL */}
                <div className="login-right">
                    <LoginAnimation />
                </div>
            </section>
        </main>
    );
};

export default Login;