import { randomUUID } from "node:crypto";
import QRCode from "qrcode";
import { revalidatePath } from "next/cache";
import { authorizeApi } from "@/lib/api-auth";
import { createPass } from "@/services/passes";

export const runtime = "nodejs";

export async function POST(request) {
    const authError = await authorizeApi(request, "create:passes");

    if (authError) {
        return authError;
    }

    let body;

    try {
        body = await request.json();
    } catch {
        return Response.json(
            { error: "Tijelo zahtjeva mora biti valjan JSON." },
            { status: 400 }
        );
    }

    if (
        typeof body?.name !== "string" ||
        typeof body?.document !== "string" ||
        !body.name.trim() ||
        !body.document.trim()
    ) {
        return Response.json(
            { error: "Ime i oznaka dokumenta ne smiju biti prazni." },
            { status: 400 }
        );
    }

    try {
        const id = randomUUID();

        const publicUrl = new URL(
            `/info/${id}`,
            process.env.APP_BASE_URL
        ).href;

        const apiUrl = new URL(
            `/passes/${id}`,
            process.env.APP_BASE_URL
        ).href;

        const png = await QRCode.toBuffer(publicUrl, {
            type: "png",
            width: 320,
            margin: 2
        });

        await createPass({
            id,
            name: body.name.trim(),
            document: body.document.trim()
        });

        revalidatePath("/");
        revalidatePath("/manage");

        return new Response(new Uint8Array(png), {
            status: 201,
            headers: {
                "Content-Type": "image/png",
                "Location": apiUrl,
                "Cache-Control": "no-store"
            }
        });
    } catch (error) {
        console.error("Izdavanje propusnice nije uspjelo:", error.message);

        return Response.json(
            { error: "Izdavanje propusnice nije uspjelo." },
            { status: 500 }
        );
    }
}