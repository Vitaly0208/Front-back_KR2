import { Link } from 'react-router-dom';
import styles from './Unauthorized.module.css';

const Unauthorized = () => {
    return (
        <div className={styles.container}>
            <h1 className={styles.title}>403 - Доступ запрещён</h1>
            <p className={styles.message}>
                У вас недостаточно прав для доступа к этой странице
            </p>
            <Link to="/products" className={styles.link}>
                Вернуться к товарам
            </Link>
        </div>
    );
};

export default Unauthorized;