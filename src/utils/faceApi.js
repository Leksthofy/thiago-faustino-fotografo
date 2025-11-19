/**
 * Utilitário para reconhecimento facial client-side usando face-api.js
 * Baseado em @vladmandic/face-api (fork mantido)
 */

let faceapi = null
let isLoading = false

/**
 * Carregar os modelos de face-api do CDN
 */
export async function loadFaceApi() {
  if (faceapi) return
  if (isLoading) return

  isLoading = true

  try {
    // Carregar face-api.js do CDN
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/dist/face-api.min.js'
    script.async = true
    
    script.onload = async () => {
      // Carregar modelos
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model/'
      
      await Promise.all([
        faceapi.nets.tinyFaceDetector.load(MODEL_URL),
        faceapi.nets.faceLandmark68Net.load(MODEL_URL),
        faceapi.nets.faceRecognitionNet.load(MODEL_URL),
        faceapi.nets.faceExpressionNet.load(MODEL_URL)
      ])
      
      console.log('Face API modelos carregados com sucesso')
    }

    script.onerror = () => {
      console.error('Erro ao carregar face-api.js')
      isLoading = false
    }

    document.head.appendChild(script)

    // Aguardar que o face-api seja definido globalmente
    return new Promise((resolve) => {
      const checkFaceApi = setInterval(() => {
        if (window.faceapi) {
          faceapi = window.faceapi
          clearInterval(checkFaceApi)
          isLoading = false
          resolve()
        }
      }, 100)

      // Timeout de 10 segundos
      setTimeout(() => {
        clearInterval(checkFaceApi)
        isLoading = false
      }, 10000)
    })
  } catch (error) {
    console.error('Erro ao carregar face-api:', error)
    isLoading = false
    throw error
  }
}

/**
 * Detectar rosto em uma imagem e retornar seu descritor
 * @param {File|string} imageInput - Arquivo de imagem ou URL
 * @returns {Promise<Float32Array|null>} Descritor do rosto ou null se não encontrado
 */
export async function detectFace(imageInput) {
  if (!faceapi) {
    await loadFaceApi()
  }

  try {
    let img

    if (typeof imageInput === 'string') {
      // URL
      img = await faceapi.fetchImage(imageInput)
    } else if (imageInput instanceof File) {
      // Arquivo
      const url = URL.createObjectURL(imageInput)
      img = await faceapi.fetchImage(url)
      URL.revokeObjectURL(url)
    } else if (imageInput instanceof Blob) {
      // Blob
      const url = URL.createObjectURL(imageInput)
      img = await faceapi.fetchImage(url)
      URL.revokeObjectURL(url)
    } else {
      throw new Error('Tipo de entrada inválido')
    }

    // Detectar rosto
    const detection = await faceapi
      .detectSingleFace(img)
      .withFaceLandmarks()
      .withFaceDescriptor()

    if (!detection) {
      return null
    }

    return detection.descriptor
  } catch (error) {
    console.error('Erro ao detectar rosto:', error)
    return null
  }
}

/**
 * Comparar dois descritores de rosto
 * Calcula a distância euclidiana entre dois descritores
 * @param {Float32Array} descriptor1 - Primeiro descritor
 * @param {Float32Array} descriptor2 - Segundo descritor
 * @returns {number} Distância (0 = idêntico, 1 = completamente diferente)
 */
export function compareFaces(descriptor1, descriptor2) {
  if (!descriptor1 || !descriptor2) {
    return 1 // Máxima distância se algum descritor estiver faltando
  }

  // Calcular distância euclidiana
  let sum = 0
  for (let i = 0; i < descriptor1.length; i++) {
    const diff = descriptor1[i] - descriptor2[i]
    sum += diff * diff
  }

  return Math.sqrt(sum)
}

/**
 * Detectar múltiplos rostos em uma imagem
 * @param {File|string} imageInput - Arquivo de imagem ou URL
 * @returns {Promise<Array>} Array de detecções com descritores
 */
export async function detectMultipleFaces(imageInput) {
  if (!faceapi) {
    await loadFaceApi()
  }

  try {
    let img

    if (typeof imageInput === 'string') {
      img = await faceapi.fetchImage(imageInput)
    } else if (imageInput instanceof File) {
      const url = URL.createObjectURL(imageInput)
      img = await faceapi.fetchImage(url)
      URL.revokeObjectURL(url)
    } else if (imageInput instanceof Blob) {
      const url = URL.createObjectURL(imageInput)
      img = await faceapi.fetchImage(url)
      URL.revokeObjectURL(url)
    }

    const detections = await faceapi
      .detectAllFaces(img)
      .withFaceLandmarks()
      .withFaceDescriptors()

    return detections
  } catch (error) {
    console.error('Erro ao detectar múltiplos rostos:', error)
    return []
  }
}

/**
 * Encontrar os N rostos mais similares em uma lista
 * @param {Float32Array} queryDescriptor - Descritor de consulta
 * @param {Array} descriptors - Array de objetos com { descriptor, data }
 * @param {number} topN - Número de resultados a retornar
 * @returns {Array} Array de resultados ordenados por similaridade
 */
export function findSimilarFaces(queryDescriptor, descriptors, topN = 10) {
  const results = descriptors
    .map((item) => ({
      ...item,
      distance: compareFaces(queryDescriptor, item.descriptor)
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, topN)

  return results
}

/**
 * Obter estatísticas de um descritor (para debug)
 * @param {Float32Array} descriptor - Descritor
 * @returns {Object} Estatísticas
 */
export function getDescriptorStats(descriptor) {
  if (!descriptor) return null

  let min = Infinity
  let max = -Infinity
  let sum = 0

  for (let i = 0; i < descriptor.length; i++) {
    const val = descriptor[i]
    min = Math.min(min, val)
    max = Math.max(max, val)
    sum += val
  }

  const mean = sum / descriptor.length
  let variance = 0

  for (let i = 0; i < descriptor.length; i++) {
    const diff = descriptor[i] - mean
    variance += diff * diff
  }

  variance /= descriptor.length

  return {
    length: descriptor.length,
    min,
    max,
    mean,
    variance,
    stdDev: Math.sqrt(variance)
  }
}
