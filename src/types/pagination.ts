import type { Ref } from 'vue'

export interface PaginatedData<T> {
  data: T[]
  meta: {
    total: number
    page: number
    lastPage: number
    [key: string]: unknown
  }
}

interface Pagination {
  page: number
  limit: number
}

interface Sort {
  sortField?: string
  sortOrder?: string
}

export interface QueryParams extends Pagination, Sort {
  search?: string
  group?: string
  user?: string
  startDate?: string
  endDate?: string
  [key: string]: unknown
}

export interface ScrollPaginationOptions<T> {
  el: Ref<HTMLElement | null>
  fetcher: (params: QueryParams) => Promise<PaginatedData<T>>
}
