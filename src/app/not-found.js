import Link from "next/link";

export default function NotFound() {
    return (
        <main>
            <h1>404 — Stranica nije pronađena</h1>
            <p>Tražena stranica ili propusnica ne postoji.</p>
            <Link href="/">Povratak na početnu stranicu</Link>
        </main>
    );
}