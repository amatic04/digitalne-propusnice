import styles from "./PassStats.module.css";

export default function PassStats({ totalCount, activeCount }) {
    return (
        <section className={styles.stats}>
            <h2>Pregled propusnica</h2>

            <div className={styles.grid}>
                <div className={styles.card}>
                    <p className={styles.label}>Ukupno propusnica</p>
                    <p className={styles.value}>{totalCount}</p>
                </div>

                <div className={styles.card}>
                    <p className={styles.label}>Aktivnih propusnica</p>
                    <p className={styles.value}>{activeCount}</p>
                </div>
            </div>
        </section>
    );
}