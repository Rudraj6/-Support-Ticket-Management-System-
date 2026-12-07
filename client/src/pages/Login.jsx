import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import AuthForm from '../components/AuthForm';
export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (location.state?.message) {
      toast(location.state.message);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate, toast]);

  return <AuthForm mode="login" />;
}
