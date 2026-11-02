import Link from "next/link";
import styles from "./Header.module.css";

export default function Header() {
    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <Link href="/" className={styles.brand}>
                    Digitalne propusnice
                </Link>

                <nav aria-label="Glavna navigacija">
                    <Link href="/" className={styles.navLink}>
                        Početna
                    </Link>
                </nav>
            </div>
        </header>
    );
}