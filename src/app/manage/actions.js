"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth0 } from "@/lib/auth0";
import { cancelPass, deletePass } from "@/services/passes";

async function getAuthorizedId(formData) {
    const session = await auth0.getSession();

    if (!session) {
        redirect("/auth/login?returnTo=/manage");
    }

    const id = formData.get("id");
    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (typeof id !== "string" || !uuidPattern.test(id)) {
        throw new Error("Nevaljan identifikator propusnice.");
    }

    return id;
}

function refreshPages(id) {
    revalidatePath("/manage");
    revalidatePath("/");
    revalidatePath(`/info/${id}`);
}

export async function cancelPassAction(formData) {
    const id = await getAuthorizedId(formData);

    await cancelPass(id);
    refreshPages(id);
}

export async function deletePassAction(formData) {
    const id = await getAuthorizedId(formData);

    await deletePass(id);
    refreshPages(id);
}