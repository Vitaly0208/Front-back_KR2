import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from "./pages/Login/Login.jsx";
import Register from "./pages/Register/Register.jsx";
import Products from "./pages/Products/Products.jsx";
import ProductForm from "./pages/ProductForm/ProductForm.jsx";
import ProtectedRoute from './components/ProtectedRoute';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import Unauthorized from "./pages/Unauthorized/Unauthorized.jsx";
import styles from './App.module.css';
import {AuthProvider} from "./context/AuthContext.jsx";
import Users from "./pages/Users/Users.jsx";

const ROLES = {
    USER: 'user',
    SELLER: 'seller',
    ADMIN: 'admin'
};

function App() {
    return (
        <AuthProvider>
            <div className={styles.app}>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/unauthorized" element={<Unauthorized />} />

                        <Route
                            path="/products"
                            element={
                                <ProtectedRoute>
                                    <Products />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/products/new"
                            element={
                                <RoleProtectedRoute allowedRoles={[ROLES.SELLER, ROLES.ADMIN]}>
                                    <ProductForm />
                                </RoleProtectedRoute>
                            }
                        />
                        <Route
                            path="/products/:id"
                            element={
                                <ProtectedRoute>
                                    <ProductForm />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/users"
                            element={
                                <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                                    <Users />
                                </RoleProtectedRoute>
                            }
                        />
                        <Route path="/" element={<Login />} />
                    </Routes>
                </BrowserRouter>
            </div>
        </AuthProvider>
    );
}

export default App;