<template>
  <AppBreadcrumb :items="[{ label: 'Gastos' }]" />
  <div class="card p-5!">
    <Toolbar class="mb-4">
      <template #start>
        <Button
          label="Borrar"
          icon="pi pi-trash"
          severity="danger"
          variant="outlined"
          @click="openDeleteManyDialog"
          :disabled="!selectedExpenses || !selectedExpenses.length"
        />
      </template>
      <template #end>
        <Button
          label="Exportar"
          icon="pi pi-download"
          severity="secondary"
          @click="dt.exportCSV()"
        />
      </template>
    </Toolbar>
    <DataTable
      ref="dt"
      dataKey="id"
      lazy
      paginator
      editMode="cell"
      v-model:selection="selectedExpenses"
      expandedRowIcon="pi pi-minus"
      collapsedRowIcon="pi pi-plus"
      :expandedRows="{}"
      :loading="fetching"
      :value="expenses?.data"
      :rows="filters.limit"
      :totalRecords="expenses?.meta.total ?? 0"
      :rowsPerPageOptions="[5, 10, 25]"
      @page="onPage"
      @sort="onSort"
      @cellEditComplete="handleEdit"
      exportFilename="expenses"
      paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
      currentPageReportTemplate="Mostrando del {first} al {last} de {totalRecords} gastos"
    >
      <template #header>
        <div class="flex flex-wrap gap-2 items-center justify-between mb-4">
          <h4 class="m-0!">Gestionar Gastos</h4>
          <div>
            <SearchField @search="handleSearch" />
          </div>
        </div>
      </template>
      <Column selectionMode="multiple" style="width: 3rem" :exportable="false" />
      <Column field="description" header="Descripción" sortable>
        <template #editor="{ data, field }">
          <InputText v-model="data[field]" autofocus fluid />
        </template>
      </Column>
      <Column field="amount" header="Monto" sortable>
        <template #body="{ data: expense }">
          {{ formatCurrency(expense.amount) }}
        </template>
      </Column>
      <Column field="user.firstName" header="Usuario" />
      <Column field="group.name" header="Grupo" />
      <Column field="expensedAt" header="Fecha gasto" sortable />
      <Column field="createdAt" header="Fecha creación" sortable />
      <Column expander style="width: 5rem" />
      <Column header="Acciones" :exportable="false">
        <template #body="{ data: expense }">
          <div class="flex gap-2">
            <Button
              icon="pi pi-trash"
              variant="outlined"
              severity="danger"
              @click="openDeleteDialog(expense.id)"
              :disabled="expense.deletedAt"
            />
          </div>
        </template>
      </Column>
      <template #expansion="{ data: expense }">
        <div class="p-4">
          <h5>Detalle</h5>
          <DataTable :value="expense.details">
            <Column field="user.fullName" header="Miembro" />
            <Column field="amount" header="Monto">
              <template #body="{ data: detail }">
                {{ formatCurrency(detail.amount) }}
              </template>
            </Column>
          </DataTable>
        </div>
      </template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  useConfirm,
  type DataTableCellEditCompleteEvent,
  type DataTablePageEvent,
  type DataTableSortEvent,
} from 'primevue'
import type { Expense } from '@/types/expense'
import type { QueryParams } from '@/types/pagination'
import AppBreadcrumb from '@/layout/AppBreadcrumb.vue'
import { useNotification } from '@/composables/useNotification'
import { useExpenseQuery } from '@/composables/query/useExpenseQuery'
import SearchField from '@/components/SearchField.vue'
import { formatCurrency, SORT_ORDER_OPTIONS } from '@/utils'

const confirm = useConfirm()
const { showToast } = useNotification()
const { findAll, remove } = useExpenseQuery()

const dt = ref()
const filters = ref<QueryParams>({ page: 1, limit: 10 })
const selectedExpenses = ref<Expense[]>([])

const { data: expenses, isFetching: fetching } = findAll(filters)
const { mutate: removeExpense } = remove()

const handleSearch = (value?: string) =>
  (filters.value = { ...filters.value, page: 1, search: value?.trim() || undefined })

const onPage = ({ page, rows }: DataTablePageEvent) =>
  (filters.value = { ...filters.value, page: page + 1, limit: rows })

const onSort = ({ sortOrder, sortField }: DataTableSortEvent) => {
  if (!sortOrder || typeof sortField !== 'string') return

  filters.value = {
    ...filters.value,
    page: 1,
    sortField,
    sortOrder: SORT_ORDER_OPTIONS[sortOrder],
  }
}

const handleEdit = (event: DataTableCellEditCompleteEvent) => {
  const { data, value, newValue, field } = event
  const trimmed = String(newValue ?? '').trim()

  if (!trimmed || trimmed === value) {
    data[field] = value
    return
  }

  data[field] = trimmed

  console.log('trimmed', trimmed)
}

const openDeleteDialog = (id: string) => {
  confirm.require({
    header: 'Eliminar gasto',
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => handleDelete(id),
  })
}

const handleDelete = async (id: string) =>
  removeExpense(id, {
    onSuccess: () => showToast({ severity: 'success', summary: 'Gasto eliminado correctamente' }),
  })

const openDeleteManyDialog = () => {
  confirm.require({
    header: 'Eliminar gastos seleccionados',
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => selectedExpenses.value.map((expense) => console.log('id', expense.id)),
  })
}
</script>
