import Link from "next/link";
import { redirect } from "next/navigation";
import { auth0 } from "@/lib/auth0";
import { getPasses } from "@/services/passes";
import {
    cancelPassAction,
    deletePassAction
} from "./actions";
import styles from "./page.module.css";

export default async function ManagePage() {
    const session = await auth0.getSession();

    if (!session) {
        redirect("/auth/login?returnTo=/manage");
    }

    const passes = await getPasses();

    return (
        <main>
            <h1>Upravljanje propusnicama</h1>
            <p>Pregled, poništavanje i brisanje propusnica.</p>

            {passes.length === 0 ? (
                <p>Nema spremljenih propusnica.</p>
            ) : (
                <ul className={styles.list}>
                    {passes.map(function (pass) {
                        return (
                            <li key={pass.id} className={styles.card}>
                                <h2>{pass.name}</h2>
                                <p>Dokument: {pass.document}</p>
                                <p>Izdano: {pass.issuedAt}</p>
                                <p>Status: <strong>{pass.status}</strong></p>

                                <div className={styles.actions}>
                                    <Link href={`/info/${pass.id}`}>
                                        Javni prikaz
                                    </Link>

                                    <form action={cancelPassAction}>
                                        <input type="hidden" name="id" value={pass.id} />
                                        <button
                                            className={styles.button}
                                            type="submit"
                                            disabled={pass.status === "CANCELLED"}
                                        >
                                            Poništi
                                        </button>
                                    </form>

                                    <form action={deletePassAction}>
                                        <input type="hidden" name="id" value={pass.id} />
                                        <button
                                            className={`${styles.button} ${styles.danger}`}
                                            type="submit"
                                        >
                                            Izbriši trajno
                                        </button>
                                    </form>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </main>
    );
}