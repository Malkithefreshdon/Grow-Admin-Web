<script setup lang="ts">
import { UserPlus, Mail, School, Globe, Check, Send, ArrowLeft } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'default',
})

const router = useRouter()
const { workspaces, fetchWorkspaces, currentWorkspace } = useWorkspace()

await fetchWorkspaces()

const form = ref({
  studentEmail: '',
  studentName: '',
  workspaceId: currentWorkspace.value?.id || (workspaces.value[0]?.id || ''),
  type: 'school' as 'public' | 'school',
})

const loading = ref(false)
const success = ref(false)

const handleInvite = async () => {
  if (!form.value.studentEmail || !form.value.workspaceId) {
    toast.error('Veuillez remplir tous les champs requis')
    return
  }

  loading.value = true

  try {
    const response = await $fetch('/api/invitations/create', {
      method: 'POST',
      body: form.value,
    })

    success.value = true
    toast.success(response.message)

    setTimeout(() => {
      success.value = false
      form.value.studentEmail = ''
      form.value.studentName = ''
    }, 4000)
  } catch (error: any) {
    toast.error(error.message || 'Une erreur est survenue')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-2xl mx-auto">
    <!-- Header -->
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ArrowLeft class="h-5 w-5" />
      </Button>
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Ajouter un élève</h1>
        <p class="text-muted-foreground mt-1">
          Invitez un élève à rejoindre votre espace de suivi
        </p>
      </div>
    </div>

    <!-- Success State -->
    <Card v-if="success" class="border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900">
      <CardContent class="pt-6">
        <div class="flex flex-col items-center text-center py-6">
          <div class="h-14 w-14 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mb-4">
            <Check class="h-7 w-7 text-green-600" />
          </div>
          <h3 class="text-lg font-medium mb-2">
            {{ form.type === 'school' ? 'Élève ajouté' : 'Invitation envoyée' }}
          </h3>
          <p class="text-muted-foreground max-w-sm">
            {{ form.type === 'school' 
              ? 'L\'élève a été connecté automatiquement à votre espace.'
              : 'L\'élève recevra un email pour valider le partage de ses données.'
            }}
          </p>
        </div>
      </CardContent>
    </Card>

    <!-- Form -->
    <form v-else @submit.prevent="handleInvite" class="space-y-6">
      
      <!-- Workspace Selection -->
      <Card>
        <CardHeader class="pb-4">
          <CardTitle class="text-base">Espace de destination</CardTitle>
        </CardHeader>
        <CardContent>
          <Select v-model="form.workspaceId">
            <SelectTrigger class="w-full">
              <SelectValue placeholder="Choisir un espace" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="ws in workspaces" :key="ws.id" :value="ws.id">
                {{ ws.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <!-- Connection Type -->
      <Card>
        <CardHeader class="pb-4">
          <CardTitle class="text-base">Mode de connexion</CardTitle>
          <CardDescription>
            Choisissez comment l'élève sera lié à votre espace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup v-model="form.type" class="grid gap-3">
            <!-- School Connection -->
            <div>
              <RadioGroupItem value="school" id="school" class="peer sr-only" />
              <Label
                for="school"
                class="flex items-start gap-4 p-4 rounded-lg border cursor-pointer hover:bg-accent transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
              >
                <div class="p-2 rounded-lg bg-primary/10 mt-0.5">
                  <School class="h-5 w-5 text-primary" />
                </div>
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-medium">Connexion établissement</span>
                    <Badge variant="default" class="text-xs">Recommandé</Badge>
                  </div>
                  <p class="text-sm text-muted-foreground">
                    L'élève est ajouté automatiquement via la licence de l'établissement. Aucune validation requise.
                  </p>
                </div>
              </Label>
            </div>

            <!-- Public Connection -->
            <div>
              <RadioGroupItem value="public" id="public" class="peer sr-only" />
              <Label
                for="public"
                class="flex items-start gap-4 p-4 rounded-lg border cursor-pointer hover:bg-accent transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
              >
                <div class="p-2 rounded-lg bg-muted mt-0.5">
                  <Globe class="h-5 w-5 text-muted-foreground" />
                </div>
                <div class="flex-1">
                  <span class="font-medium">Invitation par email</span>
                  <p class="text-sm text-muted-foreground mt-1">
                    L'élève reçoit un email et doit accepter le partage de ses données de progression.
                  </p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <!-- Student Info -->
      <Card>
        <CardHeader class="pb-4">
          <CardTitle class="text-base">Informations de l'élève</CardTitle>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="grid gap-2">
            <Label for="email">
              Adresse email <span class="text-destructive">*</span>
            </Label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                v-model="form.studentEmail"
                type="email"
                placeholder="eleve@exemple.fr"
                class="pl-10"
                required
              />
            </div>
          </div>
          
          <div class="grid gap-2">
            <Label for="name">Nom de l'élève (optionnel)</Label>
            <Input
              id="name"
              v-model="form.studentName"
              placeholder="Prénom Nom"
            />
            <p class="text-xs text-muted-foreground">
              Le nom sera récupéré automatiquement lors de la connexion de l'élève.
            </p>
          </div>
        </CardContent>
      </Card>

      <!-- Actions -->
      <div class="flex justify-end gap-3 pt-2">
        <Button variant="outline" type="button" @click="router.back()">
          Annuler
        </Button>
        <Button type="submit" :disabled="loading || !form.studentEmail || !form.workspaceId">
          <Spinner v-if="loading" class="mr-2 h-4 w-4" />
          <Send v-else class="mr-2 h-4 w-4" />
          {{ form.type === 'school' ? 'Ajouter l\'élève' : 'Envoyer l\'invitation' }}
        </Button>
      </div>
    </form>
  </div>
</template>
