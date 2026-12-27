import { BrowserRouter } from "react-router-dom";
import { hydrate, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "./auth/AuthContext.jsx";
import { ToastProvider } from "./components/ui.jsx";
import { ThemeProvider } from "./theme/ThemeContext.jsx";
import AppRoutes from "./AppRoutes.jsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 24 * 60 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

if (typeof document !== "undefined") {
  const serializedQueries = document.getElementById("public-query-cache");
  if (serializedQueries?.textContent) {
    try {
      hydrate(queryClient, JSON.parse(serializedQueries.textContent));
    } catch {
      serializedQueries.remove();
    }
  }
}

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <BrowserRouter><AppRoutes /></BrowserRouter>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
