import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useRef, useState } from "react";

import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import ProductForm from "@/pages/ProductForm";
import Audit from "@/pages/Audit";
import Categories from "@/pages/Categories";
import Reports from "@/pages/Reports";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function checkAuth(): Promise<boolean> {
  return fetch("/api/auth/me", { credentials: "include" })
    .then((r) => r.ok)
    .catch(() => false);
}

type AuthState = "loading" | "authenticated" | "unauthenticated";

function AppRoutes() {
  const [authState, setAuthState] = useState<AuthState>("loading");
  const [location, navigate] = useLocation();
  const checkedRef = useRef(false);

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;

    checkAuth().then((ok) => {
      setAuthState(ok ? "authenticated" : "unauthenticated");
    });
  }, []);

  useEffect(() => {
    if (authState === "loading") return;
    if (authState === "unauthenticated" && location !== "/login") {
      navigate("/login", { replace: true });
    } else if (authState === "authenticated" && location === "/login") {
      navigate("/dashboard", { replace: true });
    }
  }, [authState, location]);

  if (authState === "loading") {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#07111B" }}
      >
        <div
          className="w-10 h-10 rounded-full border-2 animate-spin"
          style={{ borderColor: "#14D8FF", borderTopColor: "transparent" }}
        />
      </div>
    );
  }

  if (authState === "unauthenticated" && location !== "/login") {
    return null;
  }

  return (
    <Switch>
      <Route path="/login">
        <Login
          onLogin={() => {
            setAuthState("authenticated");
            navigate("/dashboard", { replace: true });
          }}
        />
      </Route>
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/products/new" component={() => <ProductForm />} />
      <Route path="/products/:id/edit" component={() => <ProductForm />} />
      <Route path="/products/:id" component={ProductDetail} />
      <Route path="/products" component={Products} />
      <Route path="/reports" component={Reports} />
      <Route path="/audit" component={Audit} />
      <Route path="/categories" component={Categories} />
      <Route>
        <Dashboard />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRoutes />
        </WouterRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#102030",
              border: "1px solid rgba(20,216,255,0.12)",
              color: "#ffffff",
            },
          }}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
