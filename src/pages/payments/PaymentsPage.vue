<template>
  <AppBreadcrumb :items="[{ label: 'Pagos' }]" />
  <Toolbar class="mb-5">
    <template #start>
      <SearchField @search="handleSearch" />
    </template>
    <template #end>
      <Button label="Nuevo" icon="pi pi-plus" @click="router.push({ name: 'new-payment' })" />
    </template>
  </Toolbar>
  <FilterPanel
    @submit="handleFilters"
    @clear="handleClear"
    :total="data?.meta?.total"
    :showAuthUser="true"
  />
  <div v-if="data?.items.length" class="card p-1!">
    <div
      v-for="(payment, index) in data?.items"
      :key="payment.id"
      class="mx-6 py-6 transition-opacity duration-200"
      :class="{
        'border-t border-surface': index !== 0,
        'opacity-40 pointer-events-none': (isFetching || isRemoving) && removedId === payment.id,
      }"
    >
      <PaymentItem :payment="payment" @toggle="toggleMenu" />
    </div>
  </div>
  <p v-if="!isLoading && !data?.items.length" class="text-center text-lg">
    <i class="pi pi-info-circle pr-2" />
    No se encontraron pagos
  </p>
  <p v-if="isLoading || isFetchingNextPage" class="text-center">
    <ProgressSpinner style="width: 50px; height: 50px" />
  </p>
  <div ref="sentinel"></div>
  <TieredMenu ref="menu" id="overlay_menu" :model="items" :popup="true">
    <template #item="{ item, props, hasSubmenu }">
      <div class="p-tieredmenu-item-content" @click="handleMenuClick($event, item)">
        <a v-bind="props.action" class="p-tieredmenu-item-link">
          <span class="p-tieredmenu-item-icon" :class="item.icon"></span>
          <span class="p-tieredmenu-item-label">{{ item.label }}</span>
          <i v-if="hasSubmenu" class="p-icon p-tieredmenu-submenu-icon pi pi-angle-right"></i>
        </a>
      </div>
    </template>
  </TieredMenu>
  <PaymentDrawer v-model:visible="show.drawer" :payment />
  <ReceiptDrawer v-model:visible="show.receipt" :url="receipt.url" />
  <ReceiptDialog
    v-if="payment"
    :id="payment.id"
    v-model:visible="show.dialog"
    @upload="handleUpload"
  />
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { useRoute } from 'vue-router'
import { useConfirm } from 'primevue'
import type { MenuItem } from 'primevue/menuitem'
import type { QueryParams } from '@/types/pagination'
import type { Payment } from '@/types/payment'
import AppBreadcrumb from '@/layout/AppBreadcrumb.vue'
import PaymentDrawer from '@/components/payments/PaymentDrawer.vue'
import PaymentItem from '@/components/payments/PaymentItem.vue'
import ReceiptDialog from '@/components/payments/ReceiptDialog.vue'
import ReceiptDrawer from '@/components/payments/ReceiptDrawer.vue'
import SearchField from '@/components/SearchField.vue'
import { usePaymentQuery } from '@/composables/query/usePaymentQuery'
import { useNotification } from '@/composables/useNotification'
import { useReport } from '@/composables/useReport'
import { paymentsService } from '@/services/payments.service'
import { getErrorMessage } from '@/services/axios'
import { useAuthStore } from '@/stores/auth.store'
import router from '@/router'

const route = useRoute()
const confirm = useConfirm()
const { user } = useAuthStore()
const { showToast } = useNotification()
const { handleReport, reporting } = useReport(paymentsService.getReport)
const { findAll, findOne, remove, removeReceipt, updateQueryList } = usePaymentQuery()

const sentinel = ref(null)
const payment = ref<Payment | null>(null)
const show = reactive({ drawer: false, dialog: false, receipt: false })
const menu = ref()
const filters = ref<Partial<QueryParams>>({})
const receipt = reactive({ url: '', isLoading: false })

const { mutate: findPayment } = findOne()
const { mutate: removePayment, isPending: isRemoving, variables: removedId } = remove()
const { mutate: deleteReceipt } = removeReceipt()
const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isFetching } =
  findAll(filters)

useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting && hasNextPage.value && !isFetchingNextPage.value) fetchNextPage()
})

const items = computed(() => {
  const selected = payment.value

  if (!selected) return []

  const isOwner = selected.user.id === user.id

  return [
    {
      label: 'Ver',
      icon: 'pi pi-fw pi-eye',
      command: () => router.replace({ name: 'payments', params: { id: selected.id } }),
    },
    {
      label: 'Recibo',
      icon: isOwner
        ? 'pi pi-fw pi-file'
        : receipt.isLoading
          ? 'pi pi-fw pi-spinner pi-spin'
          : 'pi pi-fw pi-file',
      command: isOwner ? undefined : () => openReceiptDrawer(selected.id),
      disabled: !isOwner && !selected.fileId,
      items: isOwner
        ? [
            {
              label: 'Ver',
              icon: receipt.isLoading ? 'pi pi-fw pi-spinner pi-spin' : 'pi pi-fw pi-eye',
              command: () => openReceiptDrawer(selected.id),
              disabled: !selected.fileId,
            },
            {
              label: 'Agregar',
              icon: 'pi pi-fw pi-plus',
              command: () => (show.dialog = true),
              disabled: selected.fileId !== null,
            },
            {
              label: 'Eliminar',
              icon: 'pi pi-fw pi-times',
              command: () => openDeleteReceiptDialog(selected.id),
              disabled: !selected.fileId,
            },
          ]
        : undefined,
    },
    {
      label: 'Reporte',
      icon: reporting.value ? 'pi pi-fw pi-spinner pi-spin' : 'pi pi-fw pi-file-pdf',
      disabled: reporting.value,
      command: () => handleReport(selected.id),
    },
    {
      label: 'Eliminar',
      icon: 'pi pi-fw pi-times',
      visible: selected.user.id === user.id,
      command: () => openDeleteDialog(selected.id),
    },
  ]
})

const toggleMenu = (event: Event, selected: Payment) => {
  payment.value = selected
  menu.value.toggle(event)
}

const handleMenuClick = async (event: Event, item: MenuItem) => {
  if (item.disabled || item.items?.length) return

  event.stopPropagation()

  if (item.command) await item.command({ originalEvent: event, item })

  menu.value?.hide()
}

const openDrawer = (id: string) =>
  findPayment(id, {
    onSuccess: (data) => {
      payment.value = data
      show.drawer = true
    },
    onError: (err) => {
      router.replace({ name: 'payments' })
      showToast({ severity: 'error', summary: 'Error', detail: getErrorMessage(err) })
    },
  })

const openReceiptDrawer = async (id: string) => {
  try {
    receipt.isLoading = true
    const blob = await paymentsService.getReceipt(id)
    receipt.url = URL.createObjectURL(blob)
    show.receipt = true
  } catch (err) {
    showToast({ severity: 'error', summary: 'Error', detail: getErrorMessage(err) })
  } finally {
    receipt.isLoading = false
  }
}

const handleSearch = (value?: string) => (filters.value = { search: value })

const handleFilters = (values: QueryParams) => (filters.value = values)

const handleClear = () => (filters.value = {})

const openDeleteDialog = (id: string) => {
  confirm.require({
    header: 'Eliminar pago',
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => handleDelete(id),
  })
}

const openDeleteReceiptDialog = (id: string) => {
  confirm.require({
    header: 'Eliminar recibo',
    message: '¿Está seguro de que desea continuar?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: { label: 'No', severity: 'secondary', icon: 'pi pi-times', text: true },
    acceptProps: { label: 'Sí', severity: 'danger', icon: 'pi pi-check', outlined: true },
    accept: () => handleDeleteReceipt(id),
  })
}

const handleDelete = (id: string) =>
  removePayment(id, {
    onSuccess: () => showToast({ severity: 'success', summary: 'Pago eliminado correctamente' }),
  })

const handleUpload = () => {
  updateQueryList()
  showToast({ severity: 'success', summary: 'Recibo registrado correctamente' })
}

const handleDeleteReceipt = async (id: string) =>
  deleteReceipt(id, {
    onSuccess: () => showToast({ severity: 'success', summary: 'Recibo eliminado correctamente' }),
  })

watch(
  () => route.params.id,
  async (id) => {
    if (!id) return
    await nextTick()
    openDrawer(id as string)
  },
  { immediate: true },
)

watch(show, (isVisible) => {
  if (!isVisible.drawer && route.params.id) {
    payment.value = null
    router.replace({ name: 'payments' })
  }
})
</script>
