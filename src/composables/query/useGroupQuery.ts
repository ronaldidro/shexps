import type { Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { Group, GroupPayload } from '@/types/group'
import { groupsService } from '@/services/groups.service'
import { useQueryMutation } from '@/composables/query/useQueryMutation'
import type { QueryParams } from '@/types/pagination'

export const useGroupQuery = () => {
  const mutation = useQueryMutation()
  const queryKey = ['groups']

  const findAll = (params?: Ref<Partial<QueryParams>>) =>
    useQuery({
      queryKey: [...queryKey, params],
      queryFn: () => groupsService.getAll(params?.value),
      staleTime: 1000 * 30,
    })

  const findOne = (id: string) =>
    useQuery({ queryKey: [...queryKey, id], queryFn: () => groupsService.get(id) })

  const create = () =>
    mutation<Group, GroupPayload>((payload) => groupsService.create(payload), queryKey)

  const update = () =>
    mutation<Group, { id: string; payload: GroupPayload }>(
      ({ id, payload }) => groupsService.update(id, payload),
      queryKey,
    )

  const remove = () => mutation<Group, string>((id) => groupsService.remove(id), queryKey)

  const restore = () => mutation<Group, string>((id) => groupsService.restore(id), queryKey)

  return { findAll, findOne, create, update, remove, restore }
}
