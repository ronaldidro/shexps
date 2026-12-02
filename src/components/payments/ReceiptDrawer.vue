<template>
  <Drawer
    :visible="visible"
    @update:visible="$emit('update:visible', false)"
    header="Recibo de pago"
    position="bottom"
    style="height: auto"
  >
    <Image
      :src="url"
      alt="payment_receipt"
      preview
      imageClass="rounded-lg border border-surface-200 dark:border-surface-700"
    />
  </Drawer>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean; url: string }>()

defineEmits<{ (e: 'update:visible', value: boolean): void }>()
</script>
