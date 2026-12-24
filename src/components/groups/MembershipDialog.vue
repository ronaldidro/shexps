<template>
  <Dialog
    :visible="visible"
    @update:visible="close"
    :style="{ width: '350px' }"
    :header="`Membresía ${groupName}`"
    :modal="true"
  >
    <form @submit="onSubmit" class="flex flex-col gap-4">
      <div class="flex flex-col gap-2">
        <label for="budget">Presupuesto</label>
        <Field id="budget" name="budget" v-slot="{ field, handleChange }">
          <InputGroup>
            <InputGroupAddon>S/</InputGroupAddon>
            <InputNumber
              :modelValue="field.value"
              @update:modelValue="handleChange"
              :maxFractionDigits="2"
              locale="en-US"
              placeholder="Monto"
              fluid
            />
          </InputGroup>
        </Field>
      </div>
      <div class="flex flex-col gap-2">
        <span class="font-medium">Correos de gastos</span>
        <div class="flex items-center gap-5">
          <Field name="expenseMail.created" v-slot="{ field, handleChange }">
            <div class="flex items-center gap-2">
              <ToggleSwitch
                inputId="expenseMailCreated"
                :modelValue="field.value"
                @update:modelValue="handleChange"
              />
              <label for="expenseMailCreated">Creados</label>
            </div>
          </Field>
          <Field name="expenseMail.deleted" v-slot="{ field, handleChange }">
            <div class="flex items-center gap-2">
              <ToggleSwitch
                inputId="expenseMailDeleted"
                :modelValue="field.value"
                @update:modelValue="handleChange"
              />
              <label for="expenseMailDeleted">Eliminados</label>
            </div>
          </Field>
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <span class="font-medium">Correos de pagos</span>
        <div class="flex items-center gap-5">
          <Field name="paymentMail.created" v-slot="{ field, handleChange }">
            <div class="flex items-center gap-2">
              <ToggleSwitch
                inputId="paymentMailCreated"
                :modelValue="field.value"
                @update:modelValue="handleChange"
              />
              <label for="paymentMailCreated">Creados</label>
            </div>
          </Field>
          <Field name="paymentMail.deleted" v-slot="{ field, handleChange }">
            <div class="flex items-center gap-2">
              <ToggleSwitch
                inputId="paymentMailDeleted"
                :modelValue="field.value"
                @update:modelValue="handleChange"
              />
              <label for="paymentMailDeleted">Eliminados</label>
            </div>
          </Field>
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <span class="font-medium">Correos de presupuesto</span>
        <div class="flex items-center gap-5">
          <Field name="budgetMail.exceeded" v-slot="{ field, handleChange }">
            <div class="flex items-center gap-2">
              <ToggleSwitch
                inputId="budgetMailExceeded"
                :modelValue="field.value"
                @update:modelValue="handleChange"
              />
              <label for="budgetMailExceeded">Excedido</label>
            </div>
          </Field>
          <Field name="budgetMail.tight" v-slot="{ field, handleChange }">
            <div class="flex items-center gap-2">
              <ToggleSwitch
                inputId="budgetMailTight"
                :modelValue="field.value"
                @update:modelValue="handleChange"
              />
              <label for="budgetMailTight">Ajustado</label>
            </div>
          </Field>
        </div>
      </div>
      <div class="flex items-center justify-between">
        <Button type="button" label="Cancelar" severity="secondary" @click="close" />
        <Button type="submit" label="Guardar" icon="pi pi-check" />
      </div>
    </form>
  </Dialog>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { Field, useForm } from 'vee-validate'
import type { MembershipPayload } from '@/types/membership'

const props = defineProps<{
  visible: boolean
  groupName?: string
  initialValues: MembershipPayload
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'submit', values: MembershipPayload): void
}>()

const { handleSubmit, resetForm } = useForm()

watch(
  () => [props.visible, props.initialValues] as const,
  ([isVisible, newValues]) => {
    if (isVisible) resetForm({ values: newValues })
  },
  { deep: true, immediate: true },
)

const onSubmit = handleSubmit((values) => {
  emit('submit', values)
  emit('update:visible', false)
})

const close = () => emit('update:visible', false)
</script>
