import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginRoute from "./layout/LoginRoute/LoginRoute.tsx";
import RequireAuth from "./layout/RequireAuth/RequireAuth.tsx";
import AppShell from "./layout/AppShell/AppShell.tsx";

// Public:  /login
// Private: everything else (sidebar layout + pages live in AppShell)
export default function App () {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute/>}/>
        <Route path="/*" element={<RequireAuth><AppShell/></RequireAuth>}/>
      </Routes>
    </BrowserRouter>
  );
}
