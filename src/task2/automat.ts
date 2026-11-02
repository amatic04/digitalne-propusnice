import { Buffer } from "node:buffer";
import { writeFile } from "node:fs/promises";

export async function getToken(
  authority: string,
  audience: string,
  clientId: string,
  clientSecret: string,
  scope: string
): Promise<string> {
  const response = await fetch(
    `${authority.replace(/\/+$/, "")}/oauth/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "client_credentials",
        audience,
        client_id: clientId,
        client_secret: clientSecret,
        scope
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Dohvat tokena: HTTP ${response.status} ${response.statusText}`);
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Dohvat tokena: HTTP ${response.status}, odgovor nije JSON.`
    );
  }

  if (
    typeof data !== "object" ||
    data === null ||
    !("access_token" in data) ||
    typeof data.access_token !== "string" ||
    !data.access_token.trim()
  ) {
    throw new Error(
      `Dohvat tokena: HTTP ${response.status}, nedostaje access_token.`
    );
  }

  return data.access_token;
}

export async function issuePass(
  url: string,
  token: string,
  name: string,
  document: string
): Promise<void> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, document })
  });

  if (response.status !== 201) {
    throw new Error(`Izdavanje propusnice: HTTP ${response.status} ${response.statusText}`);
  }

  const location = response.headers.get("Location");

  if (!location) {
    throw new Error(`Izdavanje propusnice: HTTP ${response.status}, nedostaje Location.`);
  }

  let id: string | undefined;

  try {
    id = new URL(location, url).pathname.split("/").filter(Boolean).pop();
  } catch {
    throw new Error(`Izdavanje propusnice: HTTP ${response.status}, nevaljan Location.`);
  }

  if (!id) {
    throw new Error(`Izdavanje propusnice: HTTP ${response.status}, nedostaje identifikator.`);
  }

  const png = Buffer.from(await response.arrayBuffer());
  await writeFile(`${id}.png`, png);
}
