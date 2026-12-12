import api from '@/services/axios'
import type { Membership, MembershipPayload } from '@/types/membership'

export const membershipsService = {
  async update(id: string, payload: MembershipPayload) {
    const { data } = await api.patch<Membership>(`/memberships/${id}`, payload)
    return data
  },

  async remove(id: string) {
    const { data } = await api.delete<Membership>(`/memberships/${id}`)
    return data
  },

  async restore(id: string) {
    const { data } = await api.patch<Membership>(`/memberships/${id}/restore`)
    return data
  },
}
