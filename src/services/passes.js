import { passes } from "@/data/passes";

export function getPassById(id) {
    return passes.find(function (pass) {
        return pass.id === id;
    });
}