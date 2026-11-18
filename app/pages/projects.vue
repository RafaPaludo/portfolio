<script setup lang="ts">
const { data: page } = await useAsyncData('projects-page', () => {
  return queryCollection('pages').path('/projects').first()
})
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Página não encontrada',
    fatal: true
  })
}

const title = page.value?.seo?.title || page.value?.title
const description = page.value?.seo?.description || page.value?.description

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

defineOgImage('Portfolio', { title, description })
</script>

<template>
  <UPage v-if="page">
    <UPageSection
      :ui="{
        container: 'pt-0!'
      }"
    >
      <div class="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-default bg-muted/20 px-6 py-12 text-center">
        <UIcon
          name="i-lucide-hammer"
          class="size-8 text-primary"
        />
        <h2 class="text-xl font-semibold text-highlighted">
          Em construção
        </h2>
      </div>
    </UPageSection>
  </UPage>
</template>
