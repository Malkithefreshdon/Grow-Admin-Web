<script setup lang="ts">
import { Mail, MessageCircle, FileText, ExternalLink } from 'lucide-vue-next'

definePageMeta({
  layout: 'default',
})
</script>

<template>
  <div class="w-full max-w-3xl mx-auto flex flex-col gap-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">
        Aide & Support
      </h1>
      <p class="text-base text-muted-foreground mt-2">
        Comment pouvons-nous vous aider ?
      </p>
    </div>

    <!-- Options d'aide -->
    <div class="grid gap-4">
      <!-- Documentation -->
      <Card class="hover:border-primary/50 transition-colors cursor-pointer">
        <CardContent class="p-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-xl bg-primary/10">
                <FileText class="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 class="font-medium text-base">Documentation</h3>
                <p class="text-sm text-muted-foreground">
                  Guides et tutoriels pour utiliser Grow Learning
                </p>
              </div>
            </div>
            <ExternalLink class="h-5 w-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>

      <!-- Contact support -->
      <Card class="hover:border-primary/50 transition-colors cursor-pointer">
        <CardContent class="p-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-xl bg-green-500/10">
                <Mail class="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 class="font-medium text-base">Contacter le support</h3>
                <p class="text-sm text-muted-foreground">
                  Envoyez-nous un message à support@grow-learning.com
                </p>
              </div>
            </div>
            <ExternalLink class="h-5 w-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>

      <!-- FAQ -->
      <Card class="hover:border-primary/50 transition-colors cursor-pointer">
        <CardContent class="p-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-xl bg-orange-500/10">
                <MessageCircle class="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h3 class="font-medium text-base">Questions fréquentes</h3>
                <p class="text-sm text-muted-foreground">
                  Trouvez des réponses aux questions courantes
                </p>
              </div>
            </div>
            <ExternalLink class="h-5 w-5 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- FAQ rapide -->
    <Card>
      <CardHeader>
        <CardTitle class="text-base">Questions fréquentes</CardTitle>
      </CardHeader>
      <CardContent class="space-y-4">
        <Accordion type="single" collapsible>
          <AccordionItem value="1">
            <AccordionTrigger class="text-sm">Comment ajouter un élève ?</AccordionTrigger>
            <AccordionContent class="text-sm text-muted-foreground">
              Allez dans "Ajouter un élève" depuis le menu, remplissez l'email de l'élève et choisissez le mode de connexion (établissement ou invitation).
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="2">
            <AccordionTrigger class="text-sm">Comment assigner une leçon ?</AccordionTrigger>
            <AccordionContent class="text-sm text-muted-foreground">
              Rendez-vous dans la section "Leçons", sélectionnez une leçon puis cliquez sur "Assigner" et choisissez les élèves concernés.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="3">
            <AccordionTrigger class="text-sm">Comment voir les lacunes d'un élève ?</AccordionTrigger>
            <AccordionContent class="text-sm text-muted-foreground">
              La section "Lacunes à traiter" affiche toutes les difficultés détectées. Vous pouvez filtrer par élève ou par niveau de sévérité.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  </div>
</template>
