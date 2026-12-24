import { loadProducts } from "./productsApi";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";
import "./mobile.css";
Promise.race([loadProducts(), new Promise(done => setTimeout(done, 4000))]).then(() => createRoot(document.getElementById("root")).render(<BrowserRouter><App /></BrowserRouter>));