export default function PassStats({ totalCount, activeCount }) {
    return (
        <section>
            <h2>Pregled propusnica</h2>
            <p>Ukupno propusnica: {totalCount}</p>
            <p>Aktivnih propusnica: {activeCount}</p>
        </section>
    );
}