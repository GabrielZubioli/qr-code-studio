<script setup lang="ts">
defineProps<{
  errors: QrContentErrors
  dataError?: string
}>()

const contact = defineModel<ContactContent>({ required: true })
</script>

<template>
  <div class="contact">
    <UiField class="contact__wide" label="Nome" :error="errors.name ?? dataError">
      <template #default="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="contact.name"
          class="input"
          placeholder="Ana Souza"
          autocomplete="name"
          :aria-invalid="invalid"
          :aria-describedby="describedBy"
        >
      </template>
    </UiField>

    <UiField label="Telefone" :error="errors.phone">
      <template #default="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="contact.phone"
          class="input"
          type="tel"
          placeholder="+55 44 99999-0000"
          autocomplete="tel"
          :aria-invalid="invalid"
          :aria-describedby="describedBy"
        >
      </template>
    </UiField>

    <UiField label="E-mail" :error="errors.email">
      <template #default="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="contact.email"
          class="input"
          type="email"
          placeholder="ana@empresa.com.br"
          autocomplete="email"
          spellcheck="false"
          :aria-invalid="invalid"
          :aria-describedby="describedBy"
        >
      </template>
    </UiField>

    <UiField label="Empresa" optional>
      <template #default="{ id }">
        <input :id="id" v-model="contact.organization" class="input" placeholder="Supranet" autocomplete="organization">
      </template>
    </UiField>

    <UiField label="Site" optional :error="errors.website">
      <template #default="{ id, describedBy, invalid }">
        <input
          :id="id"
          v-model="contact.website"
          class="input"
          type="url"
          inputmode="url"
          placeholder="supranet.com.br"
          autocomplete="url"
          spellcheck="false"
          :aria-invalid="invalid"
          :aria-describedby="describedBy"
        >
      </template>
    </UiField>
  </div>
</template>

<style scoped>
.contact {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.contact__wide {
  grid-column: 1 / -1;
}

@container (max-width: 400px) {
  .contact {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
