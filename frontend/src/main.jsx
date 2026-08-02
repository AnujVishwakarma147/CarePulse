import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import AppContextProvider from "./context/AppContext.jsx";
import ChatContextProvider from "./features/chat/context/ChatContext.jsx";
import axios from 'axios'

axios.defaults.withCredentials = true

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AppContextProvider>
        <ChatContextProvider>
          <App />
        </ChatContextProvider>
      </AppContextProvider>
    </BrowserRouter>
  </StrictMode>,
);
