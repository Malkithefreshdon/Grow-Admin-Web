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
    toast.success('Connexion réussie')
    router.push('/')
  } else {
    error.value = result.error || 'Identifiants incorrects'
  }
}

const fillDemoCredentials = () => {
  form.value.email = 'prof.dupont@education.fr'
  form.value.password = 'demo123'
}
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Left Panel - Brand -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#6D4BFF] to-[#5038CC] p-12 flex-col justify-between text-white">
      <div>
        <div class="flex items-center gap-3 mb-12">
          <div class="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur">
            <Icon name="i-lucide-graduation-cap" class="h-6 w-6" />
          </div>
          <span class="text-xl font-semibold">Grow Learning</span>
        </div>
        
        <h1 class="text-3xl font-semibold mb-4 leading-tight">
          Bienvenue sur votre<br />espace superviseur
        </h1>
        <p class="text-lg text-white/80 max-w-md">
          Suivez la progression de vos élèves et accompagnez-les dans leur réussite scolaire.
        </p>
      </div>
      
      <div class="space-y-5">
        <div class="flex items-start gap-4">
          <div class="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="i-lucide-bar-chart-3" class="h-5 w-5" />
          </div>
          <div>
            <h3 class="font-medium mb-1">Suivi détaillé</h3>
            <p class="text-sm text-white/70">Visualisez les compétences acquises et les points à améliorer</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="i-lucide-lightbulb" class="h-5 w-5" />
          </div>
          <div>
            <h3 class="font-medium mb-1">Recommandations</h3>
            <p class="text-sm text-white/70">Recevez des suggestions de contenus adaptés</p>
          </div>
        </div>
        <div class="flex items-start gap-4">
          <div class="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="i-lucide-users" class="h-5 w-5" />
          </div>
          <div>
            <h3 class="font-medium mb-1">Gestion simplifiée</h3>
            <p class="text-sm text-white/70">Gérez facilement vos groupes et élèves</p>
          </div>
        </div>
      </div>

      <p class="text-sm text-white/50">
        © 2024 Grow Learning
      </p>
    </div>

    <!-- Right Panel - Login Form -->
    <div class="flex-1 flex items-center justify-center p-8 bg-background">
      <div class="w-full max-w-sm">
        <!-- Mobile Logo -->
        <div class="lg:hidden flex items-center gap-3 mb-8 justify-center">
          <div class="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
            <Icon name="i-lucide-graduation-cap" class="h-6 w-6 text-white" />
          </div>
          <span class="text-xl font-semibold">Grow Learning</span>
        </div>

        <div class="text-center mb-8">
          <h2 class="text-2xl font-semibold tracking-tight mb-2">
            Connexion
          </h2>
          <p class="text-muted-foreground">
            Accédez à votre espace superviseur
          </p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <Alert v-if="error" variant="destructive">
            <AlertDescription>{{ error }}</AlertDescription>
          </Alert>

          <div class="space-y-2">
            <Label for="email">Adresse email</Label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                v-model="form.email"
                type="email"
                placeholder="vous@exemple.fr"
                class="pl-10"
                autocomplete="email"
              />
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <Label for="password">Mot de passe</Label>
              <NuxtLink to="/forgot-password" class="text-sm text-primary hover:underline">
                Mot de passe oublié ?
              </NuxtLink>
            </div>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <PasswordInput
                id="password"
                v-model="form.password"
                placeholder="••••••••"
                class="pl-10"
                autocomplete="current-password"
              />
            </div>
          </div>

          <div class="flex items-center space-x-2">
            <Checkbox id="remember" />
            <Label for="remember" class="text-sm font-normal cursor-pointer">
              Rester connecté
            </Label>
          </div>

          <Button type="submit" class="w-full" size="lg" :disabled="loading">
            <Spinner v-if="loading" class="mr-2 h-4 w-4" />
            <LogIn v-else class="mr-2 h-4 w-4" />
            Se connecter
          </Button>
        </form>

        <div class="relative my-8">
          <div class="absolute inset-0 flex items-center">
            <Separator class="w-full" />
          </div>
          <div class="relative flex justify-center text-xs uppercase">
            <span class="bg-background px-2 text-muted-foreground">Démonstration</span>
          </div>
        </div>

        <Button variant="outline" class="w-full" @click="fillDemoCredentials">
          Utiliser les identifiants de démo
        </Button>

        <p class="text-center text-xs text-muted-foreground mt-8">
          Connexion sécurisée • Vos données sont protégées
        </p>
      </div>
    </div>
  </div>
</template>
