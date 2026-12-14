import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth.ts";
import AuthPage from "../../pages/AuthorizationPage/AuthorizationPage.tsx";

// The /login route: shows the auth page, and bounces signed-in users back to where they came from
function LoginRoute () {
  const { user, loading, signIn, forgotPassword } = useAuth();

  if (loading) return <div className="route-loading" role="status">Loading…</div>;
  if (user) return <Navigate to={'/'} replace/>;

  return <AuthPage onSignIn={signIn} onForgotPassword={forgotPassword}/>;
}

export default LoginRoute;
