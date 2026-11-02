import { notFound } from "next/navigation";
import { getPassById } from "@/services/passes";
import styles from "./page.module.css";

export default async function PassPage({ params }) {
    const { id } = await params;
    const pass = await getPassById(id);

    if (!pass) {
        notFound();
    }

    return (
        <main>
            <h1>Podaci propusnice</h1>

            <dl className={styles.details}>
                <dt>ID</dt>
                <dd>{pass.id}</dd>

                <dt>Ime i prezime</dt>
                <dd>{pass.name}</dd>

                <dt>Oznaka dokumenta</dt>
                <dd>{pass.document}</dd>

                <dt>Vrijeme izdavanja</dt>
                <dd>{pass.issuedAt}</dd>

                <dt>Status</dt>
                <dd>{pass.status}</dd>
            </dl>
        </main>
    );
}