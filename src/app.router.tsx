import {  createBrowserRouter, Navigate } from "react-router";
import HomePage from "./admin/pages/home/HomePage";
import PedidosPage from "./admin/pages/pedidos/PedidosPage";
import PedidoPage from "./admin/pages/pedido/PedidoPage";
import CalendarioPage from "./admin/pages/calendario/CalendarioPage";
import ComandasPage from "./admin/pages/comandas/ComandasPage";
import AdminLayout from "./admin/layouts/AdminLayout";
import ProductosCatalogoPage from "./catalogos/pages/productos/ProductosCatalogoPage";
import ProductoCatalogo from "./catalogos/pages/producto/ProductoCatalogoPage";
import { lazy } from "react";
import AuthLayout from "./auth/layouts/AuthLayout";
import { LoginPage } from "./auth/pages/login/LoginPage";
import { AdminRoute, AuthenticatedRoutes, NotAuthenticatedRoutes } from "./components/custom/routes/ProtectedRoutes";
import UsuariosPage from "./admin/pages/usuarios/UsuariosPage";
import { PedidoDetail } from "./admin/pages/pedido/PedidoDetail";
import { PrivacyPolicyPage } from "./public/pages/privacy/PrivacyPolicyPage";

const CatalogosLayout = lazy(() => import("./catalogos/layouts/CatalogosLayout"));

export const appRouter = createBrowserRouter([
    {
        path:'/auth',
        element:<NotAuthenticatedRoutes><AuthLayout></AuthLayout></NotAuthenticatedRoutes>,
        children:[
            {
                path:'login',
                element: <LoginPage></LoginPage>
            },
            {
                // El registro se quitó: las cuentas las crea el administrador
                path:'*',
                element: <Navigate to='/auth/login' replace />
            }
        ]
    },
    {
        path:'/',
        element:<AuthenticatedRoutes><AdminLayout></AdminLayout></AuthenticatedRoutes>,
        children: [
            {
                index: true,
                element: <HomePage></HomePage>
            },
            {
                path:'pedidos',
                element:<PedidosPage></PedidosPage>
            },
            {
                path:'pedidos/:id',
                element: <PedidoPage></PedidoPage>
            },
            {
                path:'pedidos/detail/:id',
                element: <PedidoDetail></PedidoDetail>
            },
            {
                path:'comandas',
                element: <ComandasPage></ComandasPage>
            },
            {
                path:'calendario',
                element: <CalendarioPage></CalendarioPage>
            },
            {
                // Gestión de usuarios: solo admin
                path:'usuarios',
                element: <AdminRoute><UsuariosPage></UsuariosPage></AdminRoute>
            }
        ]
    },
    {
        path: '/catalogos',
        element:<AuthenticatedRoutes><CatalogosLayout></CatalogosLayout></AuthenticatedRoutes>,
        children:[
            {
                path:'productos',
                index:true,
                element: <ProductosCatalogoPage></ProductosCatalogoPage>,
            },
            {
                path:'productos/:id',
                element: <ProductoCatalogo></ProductoCatalogo>
            }
        ]
    },
    {
        path: '/privacy-policy',
        element: <PrivacyPolicyPage />
    },
    {
        path: '*',
        element: <Navigate to='/'></Navigate>
    }
]);