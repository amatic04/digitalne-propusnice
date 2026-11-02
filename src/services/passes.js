import { passes } from "@/data/passes";

export function getPassById(id) {
    return passes.find(function (pass) {
        return pass.id === id;
    });
}
export function getPassStats() {
    const totalCount = passes.length;

    const activeCount = passes.filter(function (pass) {
        return pass.status === "ACTIVE";
    }).length;

    return {
        totalCount: totalCount,
        activeCount: activeCount
    };
}