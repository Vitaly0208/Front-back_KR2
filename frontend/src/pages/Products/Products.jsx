import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import styles from './Products.module.css';

const ROLES = {
    USER: 'user',
    SELLER: 'seller',
    ADMIN: 'admin'
};

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user, hasRole, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await apiClient.get('/products');
            setProducts(response.data);
        } catch (err) {
            console.error('Ошибка загрузки товаров:', err);
            if (err.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Удалить товар?')) return;

        try {
            await apiClient.delete(`/products/${id}`);
            fetchProducts();
        } catch (err) {
            alert('Ошибка удаления: ' + (err.response?.data?.error || 'Недостаточно прав'));
        }
    };

    const handleEdit = (id) => {
        navigate(`/products/${id}`);
    };

    const handleCreate = () => {
        navigate('/products/new');
    };

    const handleGoToUsers = () => {
        navigate('/users');
    };

    const handleLogout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        navigate('/login');
    };

    if (loading) {
        return <div className={styles.loading}>Загрузка...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Товары</h2>
                <div className={styles.headerActions}>
                    {/* Кнопка "Управление пользователями" — только для Админа */}
                    {hasRole([ROLES.ADMIN]) && (
                        <button
                            onClick={handleGoToUsers}
                            className={`${styles.button} ${styles.usersButton}`}
                        >
                            Пользователи
                        </button>
                    )}

                    {/* Кнопка "Создать товар" — для Продавца и Админа */}
                    {hasRole([ROLES.SELLER, ROLES.ADMIN]) && (
                        <button
                            onClick={handleCreate}
                            className={`${styles.button} ${styles.createButton}`}
                        >
                            + Создать товар
                        </button>
                    )}


                    {/* Кнопка "Выйти" */}
                    <button
                        onClick={handleLogout}
                        className={`${styles.button} ${styles.logoutButton}`}
                    >
                        Выйти
                    </button>
                </div>
            </div>

            {products.length === 0 ? (
                <div className={styles.emptyState}>
                    <p className={styles.emptyMessage}>Товары не найдены</p>
                </div>
            ) : (
                <table className={styles.table}>
                    <thead className={styles.tableHead}>
                    <tr>
                        <th className={styles.tableHeaderCell}>Название</th>
                        <th className={styles.tableHeaderCell}>Категория</th>
                        <th className={styles.tableHeaderCell}>Цена</th>
                        <th className={styles.tableHeaderCell}>Действия</th>
                    </tr>
                    </thead>
                    <tbody>
                    {products.map((product) => (
                        <tr key={product.id} className={styles.tableRow}>
                            <td className={styles.tableCell}>{product.title}</td>
                            <td className={styles.tableCell}>{product.category}</td>
                            <td className={styles.tableCell}>{product.price} ₽</td>
                            <td className={styles.tableCell}>
                                <div className={styles.actionCell}>

                                    {/* Кнопка "Редактировать" — для Продавца и Админа */}
                                    {hasRole([ROLES.SELLER, ROLES.ADMIN]) && (
                                        <button
                                            onClick={() => handleEdit(product.id)}
                                            className={styles.editButton}
                                        >
                                            Редактировать
                                        </button>
                                    )}

                                    {/* Кнопка "Удалить" — для Продавца и Админа */}
                                    {hasRole([ROLES.SELLER, ROLES.ADMIN]) && (
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className={styles.deleteButton}
                                        >
                                            Удалить
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default Products;