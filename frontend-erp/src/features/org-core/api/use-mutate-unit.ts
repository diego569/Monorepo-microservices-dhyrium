import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  assignMembership,
  createOrganizationalUnit,
  deleteMembership,
  deleteOrganizationalUnit,
  moveOrganizationalUnit,
  updateMembership,
  updateOrganizationalUnit,
} from "@/features/org-core/api/org-core.api"
import { orgCoreQueryKeys } from "@/features/org-core/api/query-keys"

export function useMutateUnit() {
  const queryClient = useQueryClient()

  const createUnit = useMutation({
    mutationFn: createOrganizationalUnit,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
    },
  })

  const updateUnit = useMutation({
    mutationFn: updateOrganizationalUnit,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
    },
  })

  const moveUnit = useMutation({
    mutationFn: moveOrganizationalUnit,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
    },
  })

  const deleteUnit = useMutation({
    mutationFn: deleteOrganizationalUnit,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
    },
  })

  const assignUnitMembership = useMutation({
    mutationFn: assignMembership,
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
      await queryClient.invalidateQueries({
        queryKey: orgCoreQueryKeys.unitMembers(variables.unitId),
      })
    },
  })

  const updateUnitMembership = useMutation({
    mutationFn: updateMembership,
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
      await queryClient.invalidateQueries({
        queryKey: orgCoreQueryKeys.unitMembers(variables.unitId),
      })
    },
  })

  const deleteUnitMembership = useMutation({
    mutationFn: deleteMembership,
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: orgCoreQueryKeys.root })
      await queryClient.invalidateQueries({
        queryKey: orgCoreQueryKeys.unitMembers(variables.unitId),
      })
    },
  })

  return {
    createUnit,
    updateUnit,
    moveUnit,
    deleteUnit,
    assignUnitMembership,
    updateUnitMembership,
    deleteUnitMembership,
  }
}
