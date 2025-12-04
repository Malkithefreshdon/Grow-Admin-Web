<script setup lang="ts">
import { FileUp, Upload, FileText, Check, Sparkles, X } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'default',
})

const files = ref<File[]>([])
const uploads = ref<{
  id: string
  name: string
  status: 'uploading' | 'processing' | 'ready' | 'error'
  progress: number
}[]>([])

const isDragging = ref(false)

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = true
}

const handleDragLeave = () => {
  isDragging.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
  
  if (e.dataTransfer?.files) {
    handleFiles(Array.from(e.dataTransfer.files))
  }
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files) {
    handleFiles(Array.from(target.files))
  }
}

const handleFiles = (newFiles: File[]) => {
  const pdfFiles = newFiles.filter(f => f.type === 'application/pdf')
  
  if (pdfFiles.length !== newFiles.length) {
    toast.error('Seuls les fichiers PDF sont acceptés')
  }
  
  if (pdfFiles.length === 0) return
  
  files.value.push(...pdfFiles)
  
  // Simulate upload for each file
  pdfFiles.forEach(file => {
    simulateUpload(file)
  })
}

const simulateUpload = async (file: File) => {
  const id = 'upload-' + Date.now() + Math.random()
  
  uploads.value.push({
    id,
    name: file.name,
    status: 'uploading',
    progress: 0,
  })
  
  const upload = uploads.value.find(u => u.id === id)!
  
  // Simulate upload progress
  for (let i = 0; i <= 100; i += 10) {
    await new Promise(r => setTimeout(r, 200))
    upload.progress = i
  }
  
  upload.status = 'processing'
  upload.progress = 0
  
  // Simulate AI processing
  for (let i = 0; i <= 100; i += 5) {
    await new Promise(r => setTimeout(r, 150))
    upload.progress = i
  }
  
  upload.status = 'ready'
  
  toast.success('Conversion terminée', {
    description: `${file.name} a été converti en cours interactif`,
  })
}

const removeUpload = (id: string) => {
  uploads.value = uploads.value.filter(u => u.id !== id)
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'uploading': return 'Téléversement...'
    case 'processing': return 'Conversion IA en cours...'
    case 'ready': return 'Prêt'
    case 'error': return 'Erreur'
    default: return ''
  }
}
</script>

<template>
  <div class="w-full max-w-3xl mx-auto flex flex-col gap-6">
    <div>
      <h2 class="text-2xl font-bold tracking-tight flex items-center gap-2">
        <FileUp class="h-6 w-6 text-primary" />
        Upload de Contenu PDF
      </h2>
      <p class="text-muted-foreground mt-1">
        Importez vos PDFs et laissez l'IA les transformer en cours interactifs
      </p>
    </div>

    <!-- Info Alert -->
    <Alert>
      <Sparkles class="h-4 w-4" />
      <AlertTitle>Conversion IA</AlertTitle>
      <AlertDescription>
        Nos algorithmes analysent votre PDF et créent automatiquement un cours interactif
        adapté au programme scolaire. Le contenu est structuré pour maximiser l'engagement des élèves.
      </AlertDescription>
    </Alert>

    <!-- Drop Zone -->
    <Card
      :class="[
        'border-2 border-dashed transition-colors cursor-pointer',
        isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
      ]"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      @click="($refs.fileInput as HTMLInputElement).click()"
    >
      <CardContent class="py-12">
        <div class="flex flex-col items-center text-center">
          <div
            :class="[
              'h-16 w-16 rounded-full flex items-center justify-center mb-4 transition-colors',
              isDragging ? 'bg-primary/20' : 'bg-muted'
            ]"
          >
            <Upload :class="['h-8 w-8', isDragging ? 'text-primary' : 'text-muted-foreground']" />
          </div>
          <h3 class="text-lg font-semibold mb-1">
            Glissez-déposez vos fichiers PDF
          </h3>
          <p class="text-muted-foreground mb-4">
            ou cliquez pour sélectionner
          </p>
          <Button variant="outline" type="button">
            <FileText class="mr-2 h-4 w-4" />
            Sélectionner des PDF
          </Button>
          <input
            ref="fileInput"
            type="file"
            accept=".pdf"
            multiple
            class="hidden"
            @change="handleFileSelect"
          >
        </div>
      </CardContent>
    </Card>

    <!-- Upload List -->
    <div v-if="uploads.length > 0" class="space-y-4">
      <h3 class="font-semibold">Fichiers</h3>
      
      <Card v-for="upload in uploads" :key="upload.id" class="overflow-hidden">
        <div class="flex items-center p-4 gap-4">
          <div
            :class="[
              'h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0',
              upload.status === 'ready' ? 'bg-green-100 dark:bg-green-900/30' :
              upload.status === 'error' ? 'bg-red-100 dark:bg-red-900/30' :
              'bg-primary/10'
            ]"
          >
            <Check v-if="upload.status === 'ready'" class="h-6 w-6 text-green-600" />
            <X v-else-if="upload.status === 'error'" class="h-6 w-6 text-red-600" />
            <FileText v-else class="h-6 w-6 text-primary" />
          </div>
          
          <div class="flex-1 min-w-0">
            <p class="font-medium truncate">{{ upload.name }}</p>
            <div class="flex items-center gap-2 text-sm">
              <span
                :class="[
                  upload.status === 'ready' ? 'text-green-600' :
                  upload.status === 'error' ? 'text-red-600' :
                  upload.status === 'processing' ? 'text-primary' :
                  'text-muted-foreground'
                ]"
              >
                {{ getStatusText(upload.status) }}
              </span>
              <span v-if="upload.status !== 'ready' && upload.status !== 'error'" class="text-muted-foreground">
                {{ upload.progress }}%
              </span>
            </div>
            
            <!-- Progress bar -->
            <div
              v-if="upload.status === 'uploading' || upload.status === 'processing'"
              class="mt-2 h-1.5 w-full bg-muted rounded-full overflow-hidden"
            >
              <div
                :class="[
                  'h-full rounded-full transition-all duration-300',
                  upload.status === 'processing' ? 'bg-gradient-to-r from-primary via-purple-500 to-primary animate-pulse' : 'bg-primary'
                ]"
                :style="{ width: `${upload.progress}%` }"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Button
              v-if="upload.status === 'ready'"
              size="sm"
              @click="$router.push('/lessons')"
            >
              Voir le cours
            </Button>
            <Button
              variant="ghost"
              size="icon"
              @click="removeUpload(upload.id)"
            >
              <X class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>

    <!-- Preview Section (shown when a file is ready) -->
    <Card v-if="uploads.some(u => u.status === 'ready')">
      <CardHeader>
        <CardTitle class="text-lg flex items-center gap-2">
          <Sparkles class="h-5 w-5 text-primary" />
          Aperçu de la conversion
        </CardTitle>
        <CardDescription>
          Voici comment l'IA a structuré votre contenu
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-4">
          <div class="p-4 rounded-lg bg-muted/50">
            <h4 class="font-semibold mb-2">Structure détectée</h4>
            <ul class="space-y-2 text-sm">
              <li class="flex items-center gap-2">
                <Check class="h-4 w-4 text-green-500" />
                <span>5 sections principales identifiées</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="h-4 w-4 text-green-500" />
                <span>12 exercices extraits</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="h-4 w-4 text-green-500" />
                <span>Compétences ciblées : Factorisation, Identités remarquables</span>
              </li>
            </ul>
          </div>

          <div class="p-4 rounded-lg bg-muted/50">
            <h4 class="font-semibold mb-2">Améliorations IA</h4>
            <ul class="space-y-2 text-sm text-muted-foreground">
              <li>✨ Ajout de visualisations interactives</li>
              <li>✨ Création de quiz de vérification</li>
              <li>✨ Intégration d'indices progressifs</li>
              <li>✨ Adaptation au niveau 2nde</li>
            </ul>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button class="w-full" @click="$router.push('/lessons')">
          Publier le cours dans le catalogue
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
