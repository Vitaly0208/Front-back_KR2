import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import styles from './Users.module.css';

const ROLES = {
    USER: 'user',
    SELLER: 'seller',
    ADMIN: 'admin'
};

const ROLE_LABELS = {
    user: 'Пользователь',
    seller: 'Продавец',
    admin: 'Администратор'
};

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editRole, setEditRole] = useState('');
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await apiClient.get('/users');
            setUsers(response.data);
        } catch (err) {
            alert('Ошибка загрузки пользователей: ' + (err.response?.data?.error || 'Недостаточно прав'));
            navigate('/products');
        } finally {
            setLoading(false);
        }
    };

    const handleBlock = async (id, email, isBlocked) => {
        const action = isBlocked ? 'Разблокировать' : 'Заблокировать';
        if (!confirm(`${action} пользователя ${email}?`)) return;

        try {
            await apiClient.put(`/users/${id}`, { isBlocked: !isBlocked });
            fetchUsers();
        } catch (err) {
            alert('Ошибка: ' + (err.response?.data?.error || 'Не удалось изменить статус'));
        }
    };

    const handleRoleChange = async (id, newRole) => {
        if (!confirm(`Изменить роль пользователя на "${ROLE_LABELS[newRole]}"?`)) return;

        try {
            await apiClient.put(`/users/${id}`, { role: newRole });
            fetchUsers();
            setEditingId(null);
            setEditRole('');
        } catch (err) {
            alert('Ошибка: ' + (err.response?.data?.error || 'Не удалось изменить роль'));
            setEditingId(null);
            setEditRole('');
        }
    };

    const startEditRole = (id, currentRole) => {
        setEditingId(id);
        setEditRole(currentRole);
    };

    const cancelEditRole = () => {
        setEditingId(null);
        setEditRole('');
    };

    if (loading) return <div className={styles.loading}>Загрузка...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Управление пользователями</h2>
                <div className={styles.userInfo}>
                    <span className={styles.currentUser}>
                        {user?.first_name} {user?.last_name}
                    </span>
                    <span className={styles.currentRole}>{ROLE_LABELS[user?.role]}</span>
                    <button onClick={logout} className={styles.logoutButton}>Выйти</button>
                </div>
            </div>

            <div className={styles.infoBlock}>
                <p className={styles.infoText}>
                    💡 Только администратор может изменять роли и блокировать пользователей
                </p>
            </div>

            <table className={styles.table}>
                <thead>
                <tr>
                    <th>Email</th>
                    <th>Имя</th>
                    <th>Роль</th>
                    <th>Статус</th>
                    <th>Действия</th>
                </tr>
                </thead>
                <tbody>
                {users.map((u) => (
                    <tr key={u.id} className={styles.tableRow}>
                        <td className={styles.tableCell}>{u.email}</td>
                        <td className={styles.tableCell}>{u.first_name} {u.last_name}</td>
                        <td className={styles.tableCell}>
                            {editingId === u.id ? (
                                <div className={styles.roleEdit}>
                                    <select
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value)}
                                        className={styles.roleSelect}
                                    >
                                        <option value={ROLES.USER}>{ROLE_LABELS.user}</option>
                                        <option value={ROLES.SELLER}>{ROLE_LABELS.seller}</option>
                                        <option value={ROLES.ADMIN}>{ROLE_LABELS.admin}</option>
                                    </select>
                                    <button
                                        onClick={() => handleRoleChange(u.id, editRole)}
                                        className={styles.saveButton}
                                    >
                                        ✓
                                    </button>
                                    <button
                                        onClick={cancelEditRole}
                                        className={styles.cancelButton}
                                    >
                                        ✗
                                    </button>
                                </div>
                            ) : (
                                <div className={styles.roleDisplay}>
                                        <span className={`${styles.roleBadge} ${styles[`role_${u.role}`]}`}>
                                            {ROLE_LABELS[u.role]}
                                        </span>
                                    {user?.role === ROLES.ADMIN && u.id !== user?.id && (
                                        <button
                                            onClick={() => startEditRole(u.id, u.role)}
                                            className={styles.editRoleButton}
                                            title="Изменить роль"
                                        >
                                            ✎
                                        </button>
                                    )}
                                </div>
                            )}
                        </td>
                        <td className={styles.tableCell}>
                                <span className={u.isBlocked ? styles.statusBlocked : styles.statusActive}>
                                    {u.isBlocked ? 'Заблокирован' : 'Активен'}
                                </span>
                        </td>
                        <td className={styles.tableCell}>
                            <div className={styles.actionCell}>
                                <button
                                    onClick={() => handleBlock(u.id, u.email, u.isBlocked)}
                                    className={u.isBlocked ? styles.unblockButton : styles.blockButton}
                                >
                                    {u.isBlocked ? 'Разблокировать' : 'Заблокировать'}
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default Users;