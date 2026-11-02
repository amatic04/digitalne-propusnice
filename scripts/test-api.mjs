import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { decodeJwt } from "jose";
import { PNG } from "pngjs";
import jsQR from "jsqr";

const requiredVariables = [
    "APP_BASE_URL",
    "AUTH0_DOMAIN",
    "AUTH0_AUDIENCE",
    "M2M_CLIENT_ID",
    "M2M_CLIENT_SECRET",
    "M2M_READ_CLIENT_ID",
    "M2M_READ_CLIENT_SECRET"
];

for (const name of requiredVariables) {
    assert.ok(process.env[name], `Nedostaje postavka: ${name}`);
}

const baseUrl = process.env.APP_BASE_URL.replace(/\/+$/, "");

function check(response, expected, description) {
    console.log(`${description}: ${response.status}`);
    assert.equal(response.status, expected, description);
}

async function getToken(scope, readOnly = false) {
    const response = await fetch(
        `https://${process.env.AUTH0_DOMAIN}/oauth/token`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                grant_type: "client_credentials",
                client_id: readOnly
                    ? process.env.M2M_READ_CLIENT_ID
                    : process.env.M2M_CLIENT_ID,
                client_secret: readOnly
                    ? process.env.M2M_READ_CLIENT_SECRET
                    : process.env.M2M_CLIENT_SECRET,
                audience: process.env.AUTH0_AUDIENCE,
                scope
            })
        }
    );

    check(
        response,
        200,
        readOnly ? "Dohvat tokena samo za čitanje" : "Dohvat tokena"
    );

    const data = await response.json();
    assert.ok(data.access_token, "Nedostaje pristupni token.");

    // Dekodiranje ovdje služi samo provjeri postavki testa.
    // API zasebno provjerava potpis i valjanost tokena.
    const payload = decodeJwt(data.access_token);
    const scopes =
        typeof payload.scope === "string"
            ? payload.scope.split(/\s+/)
            : [];

    assert.ok(
        scopes.includes("read:passes"),
        "Tokenu nedostaje read:passes."
    );

    if (readOnly) {
        assert.ok(
            !scopes.includes("create:passes"),
            "Testnoj aplikaciji dopusti samo read:passes na Auth0."
        );
    } else {
        assert.ok(
            scopes.includes("create:passes"),
            "Glavnom automatu nedostaje create:passes."
        );
    }

    return data.access_token;
}

async function main() {
    const token = await getToken("read:passes create:passes");
    const readToken = await getToken("read:passes", true);

    const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
    };

    const missingGetToken = await fetch(`${baseUrl}/passes/99`);
    check(missingGetToken, 401, "GET bez tokena");

    const missingPostToken = await fetch(`${baseUrl}/passes`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: "Test Automat",
            document: "TEST-API-001"
        })
    });
    check(missingPostToken, 401, "POST bez tokena");

    const invalidToken = await fetch(`${baseUrl}/passes/99`, {
        headers: {
            Authorization: "Bearer nevaljan-token"
        }
    });
    check(invalidToken, 401, "Nevaljan token");

    const missing = await fetch(
        `${baseUrl}/passes/99999999-9999-4999-8999-999999999999`,
        { headers }
    );
    check(missing, 404, "Nepostojeća propusnica");

    const invalidId = await fetch(`${baseUrl}/passes/99`, {
        headers
    });
    check(invalidId, 404, "Nevaljan ID");

    const emptyName = await fetch(`${baseUrl}/passes`, {
        method: "POST",
        headers,
        body: JSON.stringify({
            name: "   ",
            document: "TEST-API-001"
        })
    });
    check(emptyName, 400, "Prazno ime");

    const emptyDocument = await fetch(`${baseUrl}/passes`, {
        method: "POST",
        headers,
        body: JSON.stringify({
            name: "Test Automat",
            document: ""
        })
    });
    check(emptyDocument, 400, "Prazan dokument");

    const malformed = await fetch(`${baseUrl}/passes`, {
        method: "POST",
        headers,
        body: "{"
    });
    check(malformed, 400, "Neispravan JSON");

    const forbidden = await fetch(`${baseUrl}/passes`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${readToken}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: "Test Automat",
            document: "TEST-API-001"
        })
    });
    check(forbidden, 403, "Nedostaje create:passes");

    const created = await fetch(`${baseUrl}/passes`, {
        method: "POST",
        headers,
        body: JSON.stringify({
            name: "Test Automat",
            document: "TEST-API-001"
        })
    });
    check(created, 201, "Izdavanje propusnice");

    assert.equal(
        created.headers.get("content-type"),
        "image/png",
        "Pogrešan Content-Type."
    );

    const location = created.headers.get("location");
    assert.ok(location, "Nedostaje Location zaglavlje.");

    const apiUrl = new URL(location);
    assert.equal(apiUrl.origin, new URL(baseUrl).origin);
    assert.match(
        apiUrl.pathname,
        /^\/passes\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    const png = Buffer.from(await created.arrayBuffer());

    assert.equal(
        png.subarray(0, 8).toString("hex"),
        "89504e470d0a1a0a",
        "Odgovor nije PNG."
    );

    await mkdir("test-artifacts", { recursive: true });
    await writeFile("test-artifacts/propusnica.png", png);

    const fetched = await fetch(location, { headers });
    check(fetched, 200, "Dohvat izdane propusnice");

    const pass = await fetched.json();
    const id = apiUrl.pathname.split("/").pop();

    const image = PNG.sync.read(png);

    const decoded = jsQR(
        new Uint8ClampedArray(image.data),
        image.width,
        image.height
    );

    assert.ok(decoded, "QR kod nije moguće pročitati.");

    assert.equal(
        decoded.data,
        `${baseUrl}/info/${id}`,
        "QR kod ne sadrži adresu javne stranice."
    );

    console.log("Sadržaj QR koda je ispravan.");

    assert.equal(pass.id, id);
    assert.equal(pass.name, "Test Automat");
    assert.equal(pass.document, "TEST-API-001");
    assert.equal(pass.status, "ACTIVE");
    assert.ok(
        Number.isFinite(Date.parse(pass.issuedAt)),
        "Vrijeme izdavanja nije valjano."
    );

    const publicUrl = `${baseUrl}/info/${id}`;
    const publicPage = await fetch(publicUrl);
    check(publicPage, 200, "Javna stranica bez tokena");

    console.log("Sve provjere prošle.");
    console.log("QR slika: test-artifacts/propusnica.png");
    console.log(`Javna stranica: ${publicUrl}`);
}

main().catch(function (error) {
    console.error("Provjera nije prošla:", error.message);
    process.exitCode = 1;
});