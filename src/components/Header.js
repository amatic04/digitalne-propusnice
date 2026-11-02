import Link from "next/link";
import { auth0 } from "@/lib/auth0";
import styles from "./Header.module.css";

export default async function Header() {
    const session = await auth0.getSession();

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

                    {session ? (
                        <>
                            <Link href="/manage" className={styles.navLink}>
                                Upravljanje
                            </Link>

                            <a href="/auth/logout" className={styles.navLink}>
                                Odjava
                            </a>
                        </>
                    ) : (
                        <a href="/auth/login" className={styles.navLink}>
                            Prijava
                        </a>
                    )}
                </nav>
            </div>
        </header>
    );
}