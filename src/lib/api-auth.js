import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";

const issuer = `https://${process.env.AUTH0_DOMAIN}/`;

const jwks = createRemoteJWKSet(
    new URL(".well-known/jwks.json", issuer)
);

export async function authorizeApi(request, requiredScope) {
    const authorization = request.headers.get("authorization");
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return Response.json(
            { error: "Potreban je pristupni token." },
            {
                status: 401,
                headers: {
                    "WWW-Authenticate": "Bearer",
                    "Cache-Control": "no-store"
                }
            }
        );
    }

    let payload;

    try {
        const verified = await jwtVerify(match[1], jwks, {
            issuer,
            audience: process.env.AUTH0_AUDIENCE,
            algorithms: ["RS256"],
            requiredClaims: ["exp"]
        });

        payload = verified.payload;
    } catch {
        return Response.json(
            { error: "Pristupni token nije valjan." },
            {
                status: 401,
                headers: {
                    "WWW-Authenticate": 'Bearer error="invalid_token"',
                    "Cache-Control": "no-store"
                }
            }
        );
    }

    const scopes =
        typeof payload.scope === "string"
            ? payload.scope.split(/\s+/)
            : [];

    if (!scopes.includes(requiredScope)) {
        return Response.json(
            { error: "Nedostaje potreban opseg." },
            {
                status: 403,
                headers: {
                    "WWW-Authenticate":
                        `Bearer error="insufficient_scope", scope="${requiredScope}"`,
                    "Cache-Control": "no-store"
                }
            }
        );
    }

    return null;
}