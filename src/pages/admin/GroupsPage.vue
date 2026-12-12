<template>
  <AppBreadcrumb :items="[{ label: 'Grupos' }]" />
  <div class="card p-5!">
    <Toolbar class="mb-4">
      <template #start>
        <Button
          label="Borrar"
          icon="pi pi-trash"
          severity="danger"
          variant="outlined"
          @click="openDeleteManyDialog"
          :disabled="!selectedGroups || !selectedGroups.length"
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
      paginator
      v-model:selection="selectedGroups"
      expandedRowIcon="pi pi-minus"
      collapsedRowIcon="pi pi-plus"
      :expandedRows="{}"
      :loading="fetching"
      :value="groups"
      :rows="10"
      :filters="filters"
      :rowsPerPageOptions="[5, 10, 25]"
      exportFilename="groups"
      paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
      currentPageReportTemplate="Mostrando del {first} al {last} de {totalRecords} grupos"
    >
      <template #header>
        <div class="flex flex-wrap gap-2 items-center justify-between mb-4">
          <h4 class="m-0!">Gestionar Grupos</h4>
          <IconField>
            <InputIcon>
              <i class="pi pi-search" />
            </InputIcon>
            <InputText v-model="filters['global'].value" placeholder="Buscar" />
          </IconField>
        </div>
      </template>
      <Column selectionMode="multiple" style="width: 3rem" :exportable="false" />
      <Column field="name" header="Nombre" sortable />
      <Column field="members" header="Miembros" sortable />
      <Column field="discordWebhook" header="Webhook" sortable>
        <template #body="{ data: group }">
          {{ group.discordWebhook ? 'Si' : 'No' }}
        </template>
      </Column>
      <Column field="user.firstName" header="Usuario" sortable />
      <Column field="status" header="Estado" sortable>
        <template #body="{ data: group }">
          <Tag
            :severity="`${group.deletedAt ? 'danger' : 'success'}`"
            :value="group.status"
            rounded
          />
        </template>
      </Column>
      <Column field="createdAt" header="Fecha creación" sortable />
      <Column expander style="width: 5rem" />
      <Column header="Acciones" :exportable="false">
        <template #body="{ data: group }">
          <div class="flex gap-2">
            <Button
              icon="pi pi-refresh"
              variant="outlined"
              severity="secondary"
              @click="openRestoreDialog(group.id, 'Restaurar grupo', 'group')"
              :disabled="!group.deletedAt"
            />
            <Button
              icon="pi pi-trash"
              variant="outlined"
              severity="danger"
              @click="openDeleteDialog(group.id, 'Eliminar grupo', 'group')"
              :disabled="group.deletedAt"
            />
          </div>
        </template>
      </Column>
      <template #expansion="{ data: group }">
        <div class="p-4">
          <h5>Membresía</h5>
          <DataTable :value="group.memberships">
            <Column field="user.firstName" header="Miembro" />
            <Column field="budget" header="Presupuesto">
              <template #body="{ data: membership }">
                {{ formatCurrency(membership.budget) }}
              </template>
            </Column>
            <Column field="status" header="Estado">
              <template #body="{ data: membership }">
                <Tag
                  :severity="`${membership.deletedAt ? 'danger' : 'success'}`"
                  :value="membership.status"
                  rounded
                />
              </template>
            </Column>
            <Column field="createdAt" header="Fecha creación" />
            <Column header="Acciones" :exportable="false">
              <template #body="{ data: membership }">
                <div class="flex gap-2">
                  <Button
                    icon="pi pi-refresh"
                    variant="outlined"
                    severity="secondary"
                    @click="openRestoreDialog(membership.id, 'Restaurar membresía', 'membership')"
                    :disabled="!membership.deletedAt"
                  />
                  <Button
                    icon="pi pi-trash"
                    variant="outlined"
                    severity="danger"
                    @click="openDeleteDialog(membership.id, 'Eliminar membresía', 'membership')"
                    :disabled="membership.deletedAt"
                  />
                </div>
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
import { useConfirm } from 'primevue'
import { FilterMatchMode } from '@primevue/core/api'
import type { User } from '@/types/user'
import AppBreadcrumb from '@/layout/AppBreadcrumb.vue'
import { useNotification } from '@/composables/useNotification'
import { useGroupQuery } from '@/composables/query/useGroupQuery'
import { useMembershipQuery } from '@/composables/query/useMembershipQuery'
import { formatCurrency } from '@/utils'

const confirm = useConfirm()
const { showToast } = useNotification()
const { findAll, remove, restore } = useGroupQuery()
const { restore: restoreMembership, remove: removeMembership } = useMembershipQuery()

const { data: groups, isFetching: fetching } = findAll()
const { mutate: removeGroup } = remove()
const { mutate: deleteMembership } = removeMembership()
const { mutate: restoreGroup } = restore()
const { mutate: recoverMembership } = restoreMembership()

const dt = ref()
const selectedGroups = ref<User[]>([])
const filters = ref({ global: { value: null, matchMode: FilterMatchMode.CONTAINS } })

const openDeleteDialog = (id: string, header: string, type: 'group' | 'membership') =>
  confirm.require({
    header,
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => handleDelete(id, type),
  })

const handleDelete = async (id: string, type: 'group' | 'membership') => {
  if (type === 'group') {
    removeGroup(id, {
      onSuccess: () => showToast({ severity: 'success', summary: 'Grupo eliminado correctamente' }),
    })
    return
  }

  deleteMembership(id, {
    onSuccess: () =>
      showToast({ severity: 'success', summary: 'Membresía eliminada correctamente' }),
  })
}

const openRestoreDialog = (id: string, header: string, type: 'group' | 'membership') =>
  confirm.require({
    header,
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => handleRestore(id, type),
  })

const handleRestore = async (id: string, type: 'group' | 'membership') => {
  if (type === 'group') {
    restoreGroup(id, {
      onSuccess: () =>
        showToast({ severity: 'success', summary: 'Grupo restaurado correctamente' }),
    })
    return
  }

  recoverMembership(id, {
    onSuccess: () =>
      showToast({ severity: 'success', summary: 'Membresía restaurada correctamente' }),
  })
}

const openDeleteManyDialog = () =>
  confirm.require({
    header: 'Eliminar grupos seleccionados',
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => selectedGroups.value.map((group) => console.log('id', group.id)),
  })
</script>
