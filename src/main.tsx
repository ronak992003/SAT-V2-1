import { createRoot } from "react-dom/client";
import AppWithAuth from "./app/AppWithAuth";
import "./styles/index.css";
import { ErrorBoundary } from "./shared/components/ErrorBoundary";
import { Toaster } from "sonner";

createRoot(document.getElementById("root")!).render(
  <>
    <ErrorBoundary>
      <AppWithAuth />
    </ErrorBoundary>
    <Toaster position="top-right" richColors closeButton />
  </>
);