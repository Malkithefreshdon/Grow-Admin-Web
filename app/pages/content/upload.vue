<script setup lang="ts">
import { FileUp, Upload, FileText, Check, Sparkles, X, ArrowLeft } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

definePageMeta({
  layout: 'default',
})

const router = useRouter()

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
  
  pdfFiles.forEach(file => simulateUpload(file))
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
  
  // Simulate upload
  for (let i = 0; i <= 100; i += 10) {
    await new Promise(r => setTimeout(r, 150))
    upload.progress = i
  }
  
  upload.status = 'processing'
  upload.progress = 0
  
  // Simulate processing
  for (let i = 0; i <= 100; i += 5) {
    await new Promise(r => setTimeout(r, 100))
    upload.progress = i
  }
  
  upload.status = 'ready'
  toast.success('Conversion terminée', {
    description: `${file.name} est prêt`,
  })
}

const removeUpload = (id: string) => {
  uploads.value = uploads.value.filter(u => u.id !== id)
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'uploading': return 'Téléversement...'
    case 'processing': return 'Analyse en cours...'
    case 'ready': return 'Terminé'
    case 'error': return 'Erreur'
    default: return ''
  }
}

const fileInputRef = ref<HTMLInputElement>()
</script>

<template>
  <div class="w-full max-w-2xl mx-auto flex flex-col gap-6">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ArrowLeft class="h-5 w-5" />
      </Button>
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Importer un PDF</h1>
        <p class="text-muted-foreground mt-1">
          Transformez vos documents en leçons interactives
        </p>
      </div>
    </div>

    <!-- Info -->
    <Alert>
      <Sparkles class="h-4 w-4" />
      <AlertTitle>Conversion automatique</AlertTitle>
      <AlertDescription>
        Importez un PDF et notre système l'analysera pour créer une leçon interactive 
        avec des exercices et des quiz adaptés au niveau de vos élèves.
      </AlertDescription>
    </Alert>

    <!-- Drop Zone -->
    <Card
      :class="[
        'border-2 border-dashed transition-all cursor-pointer',
        isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/20 hover:border-primary/50'
      ]"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      @click="fileInputRef?.click()"
    >
      <CardContent class="py-16">
        <div class="flex flex-col items-center text-center">
          <div
            :class="[
              'h-14 w-14 rounded-full flex items-center justify-center mb-4',
              isDragging ? 'bg-primary/20' : 'bg-muted'
            ]"
          >
            <Upload :class="['h-7 w-7', isDragging ? 'text-primary' : 'text-muted-foreground']" />
          </div>
          <h3 class="font-medium mb-1">
            Glissez un fichier PDF ici
          </h3>
          <p class="text-sm text-muted-foreground mb-4">
            ou cliquez pour sélectionner un fichier
          </p>
          <Button variant="outline" type="button">
            Parcourir
          </Button>
          <input
            ref="fileInputRef"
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
    <div v-if="uploads.length > 0" class="space-y-3">
      <h3 class="font-medium">Fichiers importés</h3>
      
      <Card v-for="upload in uploads" :key="upload.id">
        <CardContent class="py-4">
          <div class="flex items-center gap-4">
            <div
              :class="[
                'h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0',
                upload.status === 'ready' ? 'bg-green-100 dark:bg-green-900/30' :
                upload.status === 'error' ? 'bg-red-100 dark:bg-red-900/30' :
                'bg-muted'
              ]"
            >
              <Check v-if="upload.status === 'ready'" class="h-5 w-5 text-green-600" />
              <X v-else-if="upload.status === 'error'" class="h-5 w-5 text-red-600" />
              <FileText v-else class="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div class="flex-1 min-w-0">
              <p class="font-medium text-sm truncate">{{ upload.name }}</p>
              <p
                :class="[
                  'text-xs',
                  upload.status === 'ready' ? 'text-green-600' :
                  upload.status === 'error' ? 'text-red-600' :
                  'text-muted-foreground'
                ]"
              >
                {{ getStatusText(upload.status) }}
                <span v-if="upload.status !== 'ready' && upload.status !== 'error'">
                  {{ upload.progress }}%
                </span>
              </p>
              
              <div
                v-if="upload.status === 'uploading' || upload.status === 'processing'"
                class="mt-2 h-1 w-full bg-muted rounded-full overflow-hidden"
              >
                <div
                  class="h-full bg-primary rounded-full transition-all"
                  :style="{ width: `${upload.progress}%` }"
                />
              </div>
            </div>

            <div class="flex items-center gap-2">
              <Button
                v-if="upload.status === 'ready'"
                size="sm"
                @click.stop="router.push('/lessons')"
              >
                Voir
              </Button>
              <Button
                variant="ghost"
                size="icon"
                @click.stop="removeUpload(upload.id)"
              >
                <X class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Preview (shown when ready) -->
    <Card v-if="uploads.some(u => u.status === 'ready')">
      <CardHeader>
        <CardTitle class="text-base flex items-center gap-2">
          <Sparkles class="h-4 w-4 text-primary" />
          Analyse terminée
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="space-y-3 text-sm">
          <div class="flex items-center gap-2">
            <Check class="h-4 w-4 text-green-600" />
            <span>5 sections identifiées</span>
          </div>
          <div class="flex items-center gap-2">
            <Check class="h-4 w-4 text-green-600" />
            <span>12 exercices créés</span>
          </div>
          <div class="flex items-center gap-2">
            <Check class="h-4 w-4 text-green-600" />
            <span>Compétences : Factorisation, Identités remarquables</span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button class="w-full" @click="router.push('/lessons')">
          Voir dans le catalogue
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
