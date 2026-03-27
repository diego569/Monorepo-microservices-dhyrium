export const orgCoreQueryKeys = {
  root: ["org-core"] as const,
  tree: (asOfDate?: string) => ["org-core", "tree", asOfDate ?? "current"] as const,
  erpUsers: ["org-core", "erp-users"] as const,
  unitMembers: (unitId: string, asOfDate?: string) =>
    ["org-core", "unit-members", unitId, asOfDate ?? "current"] as const,
}
