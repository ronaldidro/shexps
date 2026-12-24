import type { Group } from './group'
import type { User } from './user'

export interface Membership {
  id: string
  budget: number | null
  expenseMail: { created: boolean; deleted: boolean }
  paymentMail: { created: boolean; deleted: boolean }
  budgetMail: { exceeded: boolean; deleted: boolean }
  user: User
  group: Group
}

export type MembershipPayload = Partial<Membership>
