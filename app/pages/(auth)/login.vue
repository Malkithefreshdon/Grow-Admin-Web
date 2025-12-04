<script setup lang="ts">
import { Mail, Lock, LogIn } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'blank',
})

const router = useRouter()
const { login, isAuthenticated } = useAuth()

// Redirect if already authenticated
if (isAuthenticated.value) {
  router.push('/')
}

const form = ref({
  email: '',
  password: '',
})

const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  if (!form.value.email || !form.value.password) {
    error.value = 'Veuillez remplir tous les champs'
    return
  }

  loading.value = true
  error.value = ''

  const result = await login(form.value.email, form.value.password)

  loading.value = false

  if (result.success) {
    toast.success('Connexion réussie', {
      description: 'Bienvenue sur Grow Learning !',
    })
    router.push('/')
  } else {
    error.value = result.error || 'Erreur de connexion'
  }
}

// Demo credentials hint
const fillDemoCredentials = () => {
  form.value.email = 'prof.dupont@education.fr'
  form.value.password = 'demo123'
}
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Left Panel - Brand -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#6D4BFF] to-[#4B2FCC] p-12 flex-col justify-between text-white">
      <div>
        <div class="flex items-center gap-3 mb-8">
          <div class="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Icon name="i-lucide-graduation-cap" class="h-6 w-6" />
          </div>
          <span class="text-2xl font-bold">Grow Learning</span>
        </div>
        <h1 class="text-4xl font-bold mb-4">
          Dashboard Superviseur
        </h1>
        <p class="text-lg text-white/80">
          Suivez la progression de vos élèves et intervenez pédagogiquement en temps réel.
        </p>
      </div>
      
      <div class="space-y-6">
        <div class="flex items-start gap-4">
          <div class="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="i-lucide-bar-chart-3" class="h-5 w-5" />
          </div>
          <div>
            <h3 class="font-semibold mb-1">Analytique en temps réel</h3>
            <p class="text-sm text-white/70">Visualisez l'arbre de compétences et identifiez les lacunes</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="i-lucide-zap" class="h-5 w-5" />
          </div>
          <div>
            <h3 class="font-semibold mb-1">Intervention pédagogique</h3>
            <p class="text-sm text-white/70">Assignez des leçons adaptées aux besoins de chaque élève</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="i-lucide-users" class="h-5 w-5" />
          </div>
          <div>
            <h3 class="font-semibold mb-1">Gestion simplifiée</h3>
            <p class="text-sm text-white/70">Gérez vos classes et groupes depuis un seul endroit</p>
          </div>
        </div>
      </div>

      <p class="text-sm text-white/60">
        © 2024 Grow Learning. Démocratiser l'excellence scolaire.
      </p>
    </div>

    <!-- Right Panel - Login Form -->
    <div class="flex-1 flex items-center justify-center p-8">
      <div class="w-full max-w-md">
        <!-- Mobile Logo -->
        <div class="lg:hidden flex items-center gap-3 mb-8 justify-center">
          <div class="h-10 w-10 rounded-xl bg-[#6D4BFF] flex items-center justify-center">
            <Icon name="i-lucide-graduation-cap" class="h-6 w-6 text-white" />
          </div>
          <span class="text-2xl font-bold">Grow Learning</span>
        </div>

        <div class="text-center mb-8">
          <h2 class="text-2xl font-bold tracking-tight mb-2">
            Bienvenue
          </h2>
          <p class="text-muted-foreground">
            Connectez-vous à votre compte superviseur
          </p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <Alert v-if="error" variant="destructive" class="mb-4">
            <AlertDescription>{{ error }}</AlertDescription>
          </Alert>

          <div class="space-y-2">
            <Label for="email">Email</Label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                v-model="form.email"
                type="email"
                placeholder="professeur@education.fr"
                class="pl-10"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="password">Mot de passe</Label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <PasswordInput
                id="password"
                v-model="form.password"
                placeholder="••••••••"
                class="pl-10"
              />
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <Checkbox id="remember" />
              <Label for="remember" class="text-sm font-normal">Se souvenir de moi</Label>
            </div>
            <NuxtLink to="/forgot-password" class="text-sm text-primary hover:underline">
              Mot de passe oublié ?
            </NuxtLink>
          </div>

          <Button type="submit" class="w-full" :disabled="loading">
            <Spinner v-if="loading" class="mr-2 h-4 w-4" />
            <LogIn v-else class="mr-2 h-4 w-4" />
            Se connecter
          </Button>
        </form>

        <div class="relative my-6">
          <div class="absolute inset-0 flex items-center">
            <Separator class="w-full" />
          </div>
          <div class="relative flex justify-center text-xs uppercase">
            <span class="bg-background px-2 text-muted-foreground">Démo</span>
          </div>
        </div>

        <Button variant="outline" class="w-full" @click="fillDemoCredentials">
          <Icon name="i-lucide-play" class="mr-2 h-4 w-4" />
          Utiliser les identifiants de démo
        </Button>

        <p class="text-center text-sm text-muted-foreground mt-6">
          <Icon name="i-lucide-shield-check" class="inline h-4 w-4 mr-1" />
          Connexion sécurisée via Keycloak
        </p>
      </div>
    </div>
  </div>
</template>
