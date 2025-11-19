import React, { useState, useRef, useEffect } from 'react'
import { loadFaceApi, detectFace, compareFaces } from '../utils/faceApi'
import './FaceSearch.css'

function FaceSearch({ event, thumbnails, onResults, onSearching }) {
  const [selfieFile, setSelfieFile] = useState(null)
  const [selfiePreview, setSelfiePreview] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [threshold, setThreshold] = useState(0.55)
  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [useCameraCapture, setUseCameraCapture] = useState(false)

  useEffect(() => {
    loadFaceApi()
  }, [])

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelfieFile(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setSelfiePreview(event.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }
      })
      videoRef.current.srcObject = stream
      setUseCameraCapture(true)
    } catch (error) {
      console.error('Erro ao acessar câmera:', error)
      alert('Não foi possível acessar a câmera. Verifique as permissões.')
    }
  }

  const handleCapture = () => {
    const canvas = canvasRef.current
    const video = videoRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    
    canvas.toBlob((blob) => {
      setSelfieFile(blob)
      setSelfiePreview(canvas.toDataURL('image/jpeg'))
      
      // Parar stream
      video.srcObject.getTracks().forEach(track => track.stop())
      setUseCameraCapture(false)
    }, 'image/jpeg', 0.95)
  }

  const handleSearch = async () => {
    if (!selfieFile) {
      alert('Por favor, selecione uma selfie ou tire uma foto.')
      return
    }

    setIsProcessing(true)
    onSearching(true)
    setProgress(0)

    try {
      // Detectar rosto na selfie
      const selfieDescriptor = await detectFace(selfieFile)
      if (!selfieDescriptor) {
        alert('Nenhum rosto detectado na selfie. Tente novamente com uma foto mais clara.')
        setIsProcessing(false)
        onSearching(false)
        return
      }

      // Comparar com miniaturas
      const results = []
      const totalThumbs = thumbnails.length

      for (let i = 0; i < totalThumbs; i++) {
        const thumb = thumbnails[i]
        try {
          const thumbDescriptor = await detectFace(thumb.thumb)
          if (thumbDescriptor) {
            const distance = compareFaces(selfieDescriptor, thumbDescriptor)
            if (distance < threshold) {
              results.push({
                name: thumb.file,
                thumb: thumb.thumb,
                original: thumb.original,
                distance: distance
              })
            }
          }
        } catch (error) {
          console.error(`Erro ao processar ${thumb.file}:`, error)
        }

        setProgress(Math.round((i + 1) / totalThumbs * 100))
      }

      // Ordenar por similaridade
      results.sort((a, b) => a.distance - b.distance)

      if (results.length === 0) {
        alert(`Nenhum resultado encontrado com similaridade acima de ${(threshold * 100).toFixed(0)}%. Mostrando os 10 mais parecidos.`)
        // Mostrar os 10 mais parecidos
        // TODO: implementar
      }

      onResults(results)
    } catch (error) {
      console.error('Erro na busca:', error)
      alert('Erro ao processar a busca. Tente novamente.')
    } finally {
      setIsProcessing(false)
      onSearching(false)
      setProgress(0)
    }
  }

  return (
    <div className="face-search">
      <div className="face-search-upload">
        <h4>Envie uma selfie ou tire uma foto</h4>
        
        {!useCameraCapture && (
          <>
            <div className="upload-area">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                aria-label="Selecionar selfie"
              />
              <label htmlFor="selfie-input">
                📸 Clique para enviar uma foto
              </label>
            </div>

            <button
              className="camera-btn"
              onClick={handleCameraCapture}
              aria-label="Tirar foto com câmera"
            >
              📷 Usar Câmera
            </button>
          </>
        )}

        {useCameraCapture && (
          <div className="camera-capture">
            <video ref={videoRef} autoPlay playsInline />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <button onClick={handleCapture} className="capture-btn">
              📸 Capturar Foto
            </button>
            <button
              onClick={() => {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop())
                setUseCameraCapture(false)
              }}
              className="cancel-btn"
            >
              ✕ Cancelar
            </button>
          </div>
        )}

        {selfiePreview && !useCameraCapture && (
          <div className="preview">
            <img src={selfiePreview} alt="Selfie preview" />
          </div>
        )}
      </div>

      <div className="face-search-settings">
        <label>
          Limite de Similaridade: {(threshold * 100).toFixed(0)}%
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            disabled={isProcessing}
          />
        </label>
        <p className="threshold-info">
          Valores menores = resultados mais rigorosos (menos falsos positivos)
        </p>
      </div>

      {isProcessing && (
        <div className="progress">
          <p>Processando miniaturas: {progress}%</p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <button
        className="search-btn"
        onClick={handleSearch}
        disabled={!selfieFile || isProcessing}
        aria-label="Buscar fotos"
      >
        {isProcessing ? 'Processando...' : '🔍 Buscar'}
      </button>
    </div>
  )
}

export default FaceSearch
