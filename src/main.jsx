import "./index.css";
import App from "./App.jsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./languages/i18n.js";
import { UserProvider } from "./context/UserProvider";
import { Provider } from "react-redux";
import store from "@/redux/store";
import ErrorBoundary from "@/components/ErrorBoundary";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <UserProvider>
        <Provider store={store}>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </Provider>
      </UserProvider>
    </BrowserRouter>
  </StrictMode>
);
