import React, { useState, useEffect, useRef } from 'react'
import FaceSearch from './FaceSearch'
import NameSearch from './NameSearch'
import Mosaic from './Mosaic'
import './EventDetail.css'

function EventDetail({ event, onBack }) {
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchMode, setSearchMode] = useState('face') // 'face' ou 'name'
  const [thumbnails, setThumbnails] = useState([])
  const [mosaicUrl, setMosaicUrl] = useState(null)

  // Carregar miniaturas e mosáico
  useEffect(() => {
    loadThumbnails()
  }, [event])

  const loadThumbnails = async () => {
    try {
      const response = await fetch(`/eventos/${event.id}/thumbs/list.json`)
      const data = await response.json()
      setThumbnails(data)
      
      // Gerar URL do mosáico
      if (data.length > 0) {
        const mosaicPath = `/eventos/${event.id}/thumbs/mosaic.jpg`
        setMosaicUrl(mosaicPath)
      }
    } catch (error) {
      console.error('Erro ao carregar miniaturas:', error)
    }
  }

  const handleFaceSearch = async (results) => {
    setSearchResults(results)
    setSearchMode('face')
  }

  const handleNameSearch = async (results) => {
    setSearchResults(results)
    setSearchMode('name')
  }

  const handleDownloadAll = async () => {
    // Implementar download em ZIP
    console.log('Baixando todas as fotos...')
  }

  return (
    <div className="event-detail">
      <button className="back-button" onClick={onBack} aria-label="Voltar">
        ← Voltar
      </button>

      <div className="event-header">
        <h2>{event.name}</h2>
        <p className="event-info">{event.date} • {event.photoCount || 0} fotos</p>
      </div>

      {/* Mosáico de fundo */}
      {mosaicUrl && (
        <Mosaic url={mosaicUrl} alt={`Mosáico de ${event.name}`} />
      )}

      {/* Área de busca */}
      <div className="search-container">
        <div className="search-tabs">
          <button
            className={`search-tab ${searchMode === 'face' ? 'active' : ''}`}
            onClick={() => setSearchMode('face')}
          >
            🔍 Buscar por Rosto
          </button>
          <button
            className={`search-tab ${searchMode === 'name' ? 'active' : ''}`}
            onClick={() => setSearchMode('name')}
          >
            📝 Buscar por Nome
          </button>
        </div>

        {searchMode === 'face' && (
          <FaceSearch
            event={event}
            thumbnails={thumbnails}
            onResults={handleFaceSearch}
            onSearching={setIsSearching}
          />
        )}

        {searchMode === 'name' && (
          <NameSearch
            event={event}
            thumbnails={thumbnails}
            onResults={handleNameSearch}
          />
        )}
      </div>

      {/* Instruções */}
      <div className="instructions">
        <h3>Como usar:</h3>
        <ol>
          <li>Escolha o método de busca acima (rosto ou nome)</li>
          <li>Envie uma selfie ou digite o nome da foto</li>
          <li>Clique em "Buscar" e aguarde os resultados</li>
          <li>Baixe suas fotos gratuitamente</li>
        </ol>
      </div>

      {/* Resultados */}
      {searchResults.length > 0 && (
        <div className="search-results">
          <h3>Resultados ({searchResults.length})</h3>
          <div className="results-grid">
            {searchResults.map((result, index) => (
              <div key={index} className="result-card">
                <img src={result.thumb} alt={result.name} />
                <div className="result-info">
                  <p className="result-name">{result.name}</p>
                  {result.distance && (
                    <p className="result-distance">
                      Similaridade: {(100 - result.distance * 100).toFixed(1)}%
                    </p>
                  )}
                </div>
                <a
                  href={result.original}
                  download
                  className="download-btn"
                  aria-label={`Baixar ${result.name}`}
                >
                  ⬇️ Baixar
                </a>
              </div>
            ))}
          </div>
          
          {searchResults.length > 1 && (
            <button className="download-all-btn" onClick={handleDownloadAll}>
              📦 Baixar Tudo em ZIP
            </button>
          )}
        </div>
      )}

      {searchResults.length === 0 && !isSearching && (
        <div className="no-results">
          <p>Nenhuma busca realizada ainda. Comece enviando uma selfie ou digitando um nome.</p>
        </div>
      )}

      {isSearching && (
        <div className="loading">
          <p>Processando miniaturas...</p>
        </div>
      )}
    </div>
  )
}

export default EventDetail
