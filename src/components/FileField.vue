<template>
  <FileUpload
    name="file"
    :url
    @beforeSend="onBeforeSend"
    @upload="onUpload"
    @error="onError"
    accept="image/*"
    :fileLimit="1"
    :maxFileSize="5 * 1024 * 1024"
    :uploadButtonProps="{ severity: 'info' }"
    :cancelButtonProps="{ severity: 'danger' }"
    :previewWidth="270"
    cancelLabel="Eliminar"
    chooseLabel="Agregar"
    :pt="{
      file: { class: 'p-0!' },
      fileSize: { class: 'hidden' },
      pcFileBadge: { root: { class: 'hidden!' } },
      fileActions: { class: 'hidden' },
    }"
  >
    <template #empty>
      <span>No hay archivo seleccionado.</span>
    </template>
  </FileUpload>
</template>

<script setup lang="ts" generic="T = any">
import type {
  FileUploadBeforeSendEvent,
  FileUploadErrorEvent,
  FileUploadUploadEvent,
} from 'primevue'
import { useNotification } from '@/composables/useNotification'
import { useAuthStore } from '@/stores/auth.store'

defineProps<{ url: string }>()

const emit = defineEmits<{ upload: [response: T] }>()

const { user } = useAuthStore()
const { showToast } = useNotification()

const onBeforeSend = (e: FileUploadBeforeSendEvent) =>
  e.xhr.setRequestHeader('Authorization', `Bearer ${user.token}`)

const onUpload = (e: FileUploadUploadEvent) => emit('upload', JSON.parse(e.xhr.response))

const onError = (e: FileUploadErrorEvent) => {
  const response = JSON.parse(e.xhr.response)
  showToast({ severity: 'error', summary: 'Error', detail: response.message })
}
</script>
