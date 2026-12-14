import { createRoot } from "react-dom/client";
import "./styles.scss"; // global styles (tokens, primitives) load once for every route, including /login
import App from "./App.tsx";
import { AuthProvider } from "./layout/AuthProvider/AuthProvider.tsx";

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    <App/>
  </AuthProvider>,
);
