import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DeliveryOptionsPage } from "./pages/DeliveryOptionsPage";
import { ProductDeliveryTab } from "./pages/ProductDeliveryTab";
import { ProductDeliveryInfo } from "./pages/ProductDeliveryInfo";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DeliveryOptionsPage />} />
        <Route path="/product-delivery" element={<ProductDeliveryTab />} />
        <Route path="/product-delivery-info" element={<ProductDeliveryInfo />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
