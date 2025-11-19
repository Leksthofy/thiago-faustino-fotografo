import React, { useState } from 'react'
import './NameSearch.css'

function NameSearch({ event, thumbnails, onResults }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      alert('Digite um nome de arquivo para buscar.')
      return
    }

    setIsSearching(true)

    // Simular delay de processamento
    setTimeout(() => {
      const results = thumbnails.filter((thumb) =>
        thumb.file.toLowerCase().includes(searchTerm.toLowerCase())
      ).map((thumb) => ({
        name: thumb.file,
        thumb: thumb.thumb,
        original: thumb.original
      }))

      onResults(results)
      setIsSearching(false)
    }, 300)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="name-search">
      <div className="name-search-input">
        <input
          type="text"
          placeholder="Ex: IMG_0001, foto-familia, etc..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isSearching}
          aria-label="Buscar por nome de arquivo"
        />
      </div>

      <button
        className="search-btn"
        onClick={handleSearch}
        disabled={!searchTerm.trim() || isSearching}
        aria-label="Buscar fotos por nome"
      >
        {isSearching ? 'Buscando...' : '🔍 Buscar'}
      </button>

      <div className="name-search-tips">
        <h4>Dicas de busca:</h4>
        <ul>
          <li>Digite parte do nome do arquivo (não precisa ser exato)</li>
          <li>Use números, letras ou ambos</li>
          <li>A busca não diferencia maiúsculas de minúsculas</li>
          <li>Ex: "IMG" encontrará IMG_0001.jpg, IMG_0002.jpg, etc.</li>
        </ul>
      </div>
    </div>
  )
}

export default NameSearch
