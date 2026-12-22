<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'

defineProps<{
  errors: QrContentErrors
  dataError?: string
}>()

const wifi = defineModel<WifiContent>({ required: true })
const showPassword = ref(false)

const securityOptions = [
  { value: 'WPA', label: 'WPA/WPA2' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'Aberta' }
] as const
</script>

<template>
  <div class="wifi">
    <UiField label="Nome da rede (SSID)" :error="errors.ssid ?? dataError">
      <template #default="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="wifi.ssid"
          class="input"
          placeholder="Escritório"
          autocomplete="off"
          spellcheck="false"
          :aria-invalid="invalid"
          :aria-describedby="describedBy"
        >
      </template>
    </UiField>

    <div class="field-block">
      <span class="label">Segurança</span>
      <UiSegmented v-model="wifi.security" :options="securityOptions" label="Segurança da rede" name="wifi-security" />
    </div>

    <UiField v-if="wifi.security !== 'nopass'" label="Senha" :error="errors.password">
      <template #default="{ id, describedBy, invalid }">
        <div class="password">
          <input
            :id="id"
            v-model="wifi.password"
            class="input"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="off"
            spellcheck="false"
            :aria-invalid="invalid"
            :aria-describedby="describedBy"
          >
          <UiButton
            variant="ghost"
            size="sm"
            icon
            class="password__toggle"
            :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          >
            <component :is="showPassword ? EyeOff : Eye" :size="15" aria-hidden="true" />
          </UiButton>
        </div>
      </template>
    </UiField>

    <label class="checkbox">
      <input v-model="wifi.hidden" type="checkbox">
      Rede oculta
    </label>
  </div>
</template>

<style scoped>
.wifi {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-size: 14px;
  font-weight: 600;
}

.password {
  position: relative;
}

.password .input {
  padding-right: 52px;
}

.password__toggle {
  position: absolute;
  top: 7px;
  right: 7px;
}

.checkbox {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: fit-content;
  min-height: 32px;
  color: var(--text-muted);
  font-size: 14px;
  cursor: pointer;
}

.checkbox input {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--primary);
}
</style>
