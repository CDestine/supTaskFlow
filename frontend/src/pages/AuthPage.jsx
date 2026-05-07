import { useState } from "react";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="auth-page">
      <div className="auth-left-content">
        <h2>
          Organisez.
          <br />
          <span>Collaborez.</span>
          <br />
          Livrez.
        </h2>
        <p>
          SupTaskFlow vous aide à gérer vos projets avec clarté, fluidité et
          efficacité.
        </p>
      </div>

      <div className="auth-right">
        <div className="auth-container">
          <div className="auth-logo">
            <h1>SupTaskFlow</h1>
            <p>Gérez vos projets avec style</p>
          </div>
          {isLogin ? (
            <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
          ) : (
            <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
