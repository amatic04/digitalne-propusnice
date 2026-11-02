import { pool } from "@/lib/db";

export async function getPassById(id) {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) {
    return undefined;
  }

  const result = await pool.query(
    `
      SELECT
        id,
        name,
        document,
        issued_at AS "issuedAt",
        status
      FROM passes
      WHERE id = $1
    `,
    [id]
  );

  const pass = result.rows[0];

  if (!pass) {
    return undefined;
  }

  return {
    ...pass,
    issuedAt: pass.issuedAt.toISOString()
  };
}

export async function getPassStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*)::integer AS "totalCount",
      COUNT(*) FILTER (
        WHERE status = 'ACTIVE'
      )::integer AS "activeCount"
    FROM passes
  `);

  return result.rows[0];
}
export async function getPasses() {
  const result = await pool.query(`
    SELECT
      id,
      name,
      document,
      issued_at AS "issuedAt",
      status
    FROM passes
    ORDER BY issued_at DESC, id
  `);

  return result.rows.map(function (pass) {
    return {
      ...pass,
      issuedAt: pass.issuedAt.toISOString()
    };
  });
}

export async function cancelPass(id) {
  await pool.query(
    "UPDATE passes SET status = 'CANCELLED' WHERE id = $1",
    [id]
  );
}

export async function deletePass(id) {
  await pool.query(
    "DELETE FROM passes WHERE id = $1",
    [id]
  );
}

export async function createPass({ id, name, document }) {
  await pool.query(
    `
      INSERT INTO passes (id, name, document)
      VALUES ($1, $2, $3)
    `,
    [id, name, document]
  );
}