<script setup lang="ts">
import { UserPlus, Mail, School, Globe, Check, Send } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'default',
})

const { workspaces, fetchWorkspaces, currentWorkspace } = useWorkspace()

await fetchWorkspaces()

const form = ref({
  studentEmail: '',
  studentName: '',
  workspaceId: currentWorkspace.value?.id || '',
  type: 'public' as 'public' | 'school',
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

    // Reset form after delay
    setTimeout(() => {
      success.value = false
      form.value = {
        studentEmail: '',
        studentName: '',
        workspaceId: currentWorkspace.value?.id || '',
        type: 'public',
      }
    }, 3000)
  } catch (error: any) {
    toast.error(error.message || 'Erreur lors de l\'envoi de l\'invitation')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-2xl mx-auto">
    <div class="mb-8">
      <h2 class="text-2xl font-bold tracking-tight flex items-center gap-2">
        <UserPlus class="h-6 w-6 text-primary" />
        Inviter un élève
      </h2>
      <p class="text-muted-foreground mt-1">
        Ajoutez un nouvel élève à votre workspace via le processus de "Handshake"
      </p>
    </div>

    <!-- Success State -->
    <Card v-if="success" class="border-green-500 bg-green-50 dark:bg-green-950/20">
      <CardContent class="pt-6">
        <div class="flex flex-col items-center text-center py-8">
          <div class="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mb-4">
            <Check class="h-8 w-8 text-green-600" />
          </div>
          <h3 class="text-xl font-semibold mb-2">Invitation envoyée !</h3>
          <p class="text-muted-foreground">
            {{ form.type === 'school' 
              ? 'L\'élève a été automatiquement connecté via la licence école.'
              : 'L\'élève recevra un email pour valider la connexion.'
            }}
          </p>
        </div>
      </CardContent>
    </Card>

    <!-- Invitation Form -->
    <form v-else @submit.prevent="handleInvite" class="space-y-6">
      <!-- Connection Type Selection -->
      <Card>
        <CardHeader>
          <CardTitle class="text-lg">Type de connexion</CardTitle>
          <CardDescription>
            Choisissez comment l'élève sera lié à votre workspace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup v-model="form.type" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Public Case -->
            <div class="relative">
              <RadioGroupItem value="public" id="public" class="peer sr-only" />
              <Label
                for="public"
                class="flex flex-col p-4 rounded-lg border-2 cursor-pointer hover:bg-accent transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
              >
                <div class="flex items-center gap-3 mb-2">
                  <div class="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <Globe class="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <span class="font-semibold">Cas Public</span>
                    <Badge variant="secondary" class="ml-2">Standard</Badge>
                  </div>
                </div>
                <p class="text-sm text-muted-foreground">
                  L'élève reçoit une invitation et doit <strong>valider le partage de ses données</strong> avant d'être connecté.
                </p>
                <ul class="mt-3 text-xs text-muted-foreground space-y-1">
                  <li class="flex items-center gap-1">
                    <Check class="h-3 w-3 text-green-500" />
                    Consentement explicite de l'élève
                  </li>
                  <li class="flex items-center gap-1">
                    <Check class="h-3 w-3 text-green-500" />
                    Adapté aux tuteurs et parents
                  </li>
                </ul>
              </Label>
            </div>

            <!-- School Case -->
            <div class="relative">
              <RadioGroupItem value="school" id="school" class="peer sr-only" />
              <Label
                for="school"
                class="flex flex-col p-4 rounded-lg border-2 cursor-pointer hover:bg-accent transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
              >
                <div class="flex items-center gap-3 mb-2">
                  <div class="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                    <School class="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <span class="font-semibold">Cas École</span>
                    <Badge variant="default" class="ml-2">Licence</Badge>
                  </div>
                </div>
                <p class="text-sm text-muted-foreground">
                  Connexion <strong>automatique</strong> via la licence établissement. Aucune validation requise.
                </p>
                <ul class="mt-3 text-xs text-muted-foreground space-y-1">
                  <li class="flex items-center gap-1">
                    <Check class="h-3 w-3 text-green-500" />
                    Intégration immédiate
                  </li>
                  <li class="flex items-center gap-1">
                    <Check class="h-3 w-3 text-green-500" />
                    Pour les établissements abonnés
                  </li>
                </ul>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <!-- Student Information -->
      <Card>
        <CardHeader>
          <CardTitle class="text-lg">Informations de l'élève</CardTitle>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <Label for="email">
                Email de l'élève
                <span class="text-destructive">*</span>
              </Label>
              <div class="relative">
                <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  v-model="form.studentEmail"
                  type="email"
                  placeholder="eleve@email.com"
                  class="pl-10"
                  required
                />
              </div>
            </div>
            <div class="space-y-2">
              <Label for="name">Nom de l'élève (optionnel)</Label>
              <Input
                id="name"
                v-model="form.studentName"
                placeholder="Prénom Nom"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="workspace">
              Workspace de destination
              <span class="text-destructive">*</span>
            </Label>
            <Select v-model="form.workspaceId">
              <SelectTrigger>
                <SelectValue placeholder="Choisir un workspace" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="ws in workspaces" :key="ws.id" :value="ws.id">
                  {{ ws.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <!-- Info Box -->
      <Alert>
        <Icon name="i-lucide-info" class="h-4 w-4" />
        <AlertTitle>Comment ça fonctionne ?</AlertTitle>
        <AlertDescription>
          <ul class="mt-2 space-y-1 text-sm">
            <li v-if="form.type === 'public'">
              1. L'élève reçoit un email d'invitation
            </li>
            <li v-if="form.type === 'public'">
              2. Il clique sur le lien et accepte le partage de données
            </li>
            <li v-if="form.type === 'public'">
              3. Ses données de progression deviennent visibles dans votre dashboard
            </li>
            <li v-if="form.type === 'school'">
              1. L'élève est automatiquement ajouté via la licence de l'établissement
            </li>
            <li v-if="form.type === 'school'">
              2. Ses données sont immédiatement synchronisées
            </li>
          </ul>
        </AlertDescription>
      </Alert>

      <!-- Submit Button -->
      <div class="flex justify-end gap-3">
        <Button variant="outline" type="button" @click="$router.push('/workspaces')">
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
