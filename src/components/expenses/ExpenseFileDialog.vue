<template>
  <Dialog
    :visible="visible"
    @update:visible="$emit('update:visible', false)"
    :style="{ width: '350px' }"
    header="Procesar imagen con IA"
    :modal="true"
  >
    <div class="card p-1! flex flex-col gap-4">
      <Message icon="pi pi-fw pi-info-circle">
        Elige una imagen donde se visualice el gasto con letra clara y legible.
      </Message>
      <FileField :url="`${API_URL}/expenses/upload`" @upload="onUpload" @error="onError" />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import FileField from '@/components/FileField.vue'
import { API_URL } from '@/utils'

defineProps<{ visible: boolean }>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  upload: [{ description: string; amount: number }]
  error: [{ statusCode: number; message: string }]
}>()

const onUpload = (response: { description: string; amount: number }) => {
  emit('upload', response)
  emit('update:visible', false)
}

const onError = (response: { statusCode: number; message: string }) => {
  emit('error', response)
  emit('update:visible', false)
}
</script>
