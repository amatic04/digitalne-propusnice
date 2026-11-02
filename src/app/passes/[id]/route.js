import { authorizeApi } from "@/lib/api-auth";
import { getPassById } from "@/services/passes";

export const runtime = "nodejs";

export async function GET(request, { params }) {
    const authError = await authorizeApi(request, "read:passes");

    if (authError) {
        return authError;
    }

    const { id } = await params;
    const pass = await getPassById(id);

    if (!pass) {
        return Response.json(
            { error: "Propusnica nije pronađena." },
            { status: 404, headers: { "Cache-Control": "no-store" } }
        );
    }

    return Response.json(pass, {
        headers: { "Cache-Control": "no-store" }
    });
}