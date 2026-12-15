import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import { RequireAdmin, RequireAuth } from "./components/Guards.jsx";
import { Container, Skeleton } from "./components/ui.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import Checkout from "./pages/Checkout.jsx";
import Confirmation from "./pages/Confirmation.jsx";
import Orders from "./pages/Orders.jsx";
import OrderPage from "./pages/OrderPage.jsx";
import { Login, Register } from "./pages/AuthPages.jsx";
import NotFound from "./pages/NotFound.jsx";

// The admin area is loaded only when an admin opens it.
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout.jsx"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard.jsx"));
const AdminProducts = lazy(() => import("./pages/admin/AdminProducts.jsx"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories.jsx"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders.jsx"));
const AdminOrderPage = lazy(() => import("./pages/admin/AdminOrderPage.jsx"));

const Loading = (
  <Container className="py-10">
    <Skeleton className="h-8 w-48" />
    <Skeleton className="mt-6 h-64 w-full" />
  </Container>
);

export const routes = [
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/products", element: <Products /> },
      { path: "/products/:id", element: <ProductPage /> },
      { path: "/cart", element: <CartPage /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "/checkout", element: <Checkout /> },
          { path: "/orders", element: <Orders /> },
          { path: "/orders/:id", element: <OrderPage /> },
          { path: "/orders/:id/confirmation", element: <Confirmation /> },
        ],
      },
      {
        element: <RequireAdmin />,
        children: [
          {
            path: "/admin",
            element: <Suspense fallback={Loading}><AdminLayout /></Suspense>,
            children: [
              { index: true, element: <Suspense fallback={Loading}><Dashboard /></Suspense> },
              { path: "products", element: <Suspense fallback={Loading}><AdminProducts /></Suspense> },
              { path: "categories", element: <Suspense fallback={Loading}><AdminCategories /></Suspense> },
              { path: "orders", element: <Suspense fallback={Loading}><AdminOrders /></Suspense> },
              { path: "orders/:id", element: <Suspense fallback={Loading}><AdminOrderPage /></Suspense> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
];

const router = createBrowserRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}
