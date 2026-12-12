import type { Membership, MembershipPayload } from '@/types/membership'
import { useQueryMutation } from '@/composables/query/useQueryMutation'
import { membershipsService } from '@/services/memberships.service'

export const useMembershipQuery = () => {
  const mutation = useQueryMutation()
  const queryKey = ['groups']

  const update = () =>
    mutation<Membership, { id: string; payload: MembershipPayload }>(
      ({ id, payload }) => membershipsService.update(id, payload),
      queryKey,
    )

  const remove = () => mutation<Membership, string>((id) => membershipsService.remove(id), queryKey)

  const restore = () =>
    mutation<Membership, string>((id) => membershipsService.restore(id), queryKey)

  return { update, remove, restore }
}
