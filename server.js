import express from 'express'
import multer from 'multer'
import cors from 'cors'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { createReadStream } from 'fs'
import { pipeline } from 'stream/promises'
import archiver from 'archiver'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'dist')))
app.use(express.static(path.join(__dirname, 'public')))
app.use('/eventos', express.static(path.join(__dirname, 'eventos')))

// Configurar upload
const upload = multer({
  dest: path.join(__dirname, 'uploads'),
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
})

/**
 * POST /api/upload-event
 * Fazer upload de um novo evento (ZIP com fotos)
 */
app.post('/api/upload-event', upload.single('file'), async (req, res) => {
  try {
    const { eventName, eventDate, password } = req.body

    // Validar autenticação
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Senha incorreta' })
    }

    if (!req.file || !eventName || !eventDate) {
      return res.status(400).json({ error: 'Dados incompletos' })
    }

    // TODO: Implementar extração do ZIP, geração de miniaturas, etc.
    res.json({ success: true, message: 'Evento recebido (processamento em desenvolvimento)' })
  } catch (error) {
    console.error('Erro no upload:', error)
    res.status(500).json({ error: 'Erro ao processar upload' })
  }
})

/**
 * GET /api/event/:id/mosaic
 * Obter lista de miniaturas de um evento
 */
app.get('/api/event/:id/mosaic', (req, res) => {
  try {
    const { id } = req.params
    const listPath = path.join(__dirname, 'eventos', id, 'thumbs', 'list.json')

    if (!fs.existsSync(listPath)) {
      return res.status(404).json({ error: 'Evento não encontrado' })
    }

    const list = JSON.parse(fs.readFileSync(listPath, 'utf-8'))
    res.json(list)
  } catch (error) {
    console.error('Erro ao obter mosáico:', error)
    res.status(500).json({ error: 'Erro ao obter mosáico' })
  }
})

/**
 * POST /api/search/selfie
 * Buscar fotos por reconhecimento facial (backend)
 */
app.post('/api/search/selfie', upload.single('selfie'), async (req, res) => {
  try {
    const { eventId } = req.body

    if (!req.file || !eventId) {
      return res.status(400).json({ error: 'Dados incompletos' })
    }

    // TODO: Implementar busca por reconhecimento facial no backend
    res.json({ results: [] })
  } catch (error) {
    console.error('Erro na busca:', error)
    res.status(500).json({ error: 'Erro ao processar busca' })
  }
})

/**
 * GET /api/download/:eventId/zip
 * Baixar todas as fotos de um evento em ZIP
 */
app.get('/api/download/:eventId/zip', async (req, res) => {
  try {
    const { eventId } = req.params
    const eventPath = path.join(__dirname, 'eventos', eventId, 'fotos')

    if (!fs.existsSync(eventPath)) {
      return res.status(404).json({ error: 'Evento não encontrado' })
    }

    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="${eventId}.zip"`)

    const archive = archiver('zip', { zlib: { level: 9 } })
    archive.pipe(res)
    archive.directory(eventPath, false)
    await archive.finalize()
  } catch (error) {
    console.error('Erro ao gerar ZIP:', error)
    res.status(500).json({ error: 'Erro ao gerar ZIP' })
  }
})

/**
 * GET /api/health
 * Verificar saúde da API
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Servir index.html para rotas não encontradas (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'), (err) => {
    if (err) {
      res.status(404).send('Página não encontrada')
    }
  })
})

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`)
})
