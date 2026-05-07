import { useState } from 'react';
import { login } from '../../api/auth';
import useAuthStore from '../../store/authStore';
import useToast from '../../hooks/useToast';
import Spinner from '../ui/Spinner';

const LoginForm = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const user = await login(email, password);
      setUser(user);
      toast.success('Connexion réussie !');
    } catch (err) {
      toast.error('Email ou mot de passe incorrect');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            required
          />
        </div>
        <div className="form-group">
          <label>Mot de passe</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? <Spinner size="sm" /> : 'Se connecter'}
        </button>
      </form>
      <p>
        Pas encore de compte ?{' '}
        <span className="link" onClick={onSwitchToRegister}>
          S'inscrire
        </span>
      </p>
    </div>
  );
};

export default LoginForm;
