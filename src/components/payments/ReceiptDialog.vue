<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', false)"
    :style="{ width: '350px' }"
    header="Agregar recibo"
    :modal="true"
  >
    <div class="card p-1! flex flex-col gap-4">
      <Message icon="pi pi-fw pi-info-circle">Selecciona la imagen del recibo de pago</Message>
      <FileField :url="`${API_URL}/payments/${id}/receipt`" @upload="onUpload" />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import type { Payment } from '@/types/payment'
import FileField from '@/components/FileField.vue'
import { API_URL } from '@/utils'

defineProps<{ id: string; visible: boolean }>()

const emit = defineEmits<{ 'update:visible': [value: boolean]; upload: [payment: Payment] }>()

const onUpload = (response: Payment) => {
  emit('upload', response)
  emit('update:visible', false)
}
</script>
