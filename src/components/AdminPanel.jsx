import React, { useState } from 'react'
import './AdminPanel.css'

function AdminPanel({ events, onEventUpdated, onClose }) {
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [eventName, setEventName] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleLogin = () => {
    // MVP: senha simples (em produção, usar autenticação real)
    if (password === 'admin123') {
      setIsAuthenticated(true)
      setPassword('')
    } else {
      alert('Senha incorreta.')
    }
  }

  const handleFileSelect = (e) => {
    setUploadFile(e.target.files[0])
  }

  const handleUploadEvent = async () => {
    if (!uploadFile || !eventName || !eventDate) {
      alert('Preencha todos os campos.')
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', uploadFile)
      formData.append('eventName', eventName)
      formData.append('eventDate', eventDate)

      const response = await fetch('/api/upload-event', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        alert('Evento enviado com sucesso!')
        setUploadFile(null)
        setEventName('')
        setEventDate('')
        onEventUpdated()
      } else {
        alert('Erro ao enviar evento.')
      }
    } catch (error) {
      console.error('Erro:', error)
      alert('Erro ao enviar evento.')
    } finally {
      setIsUploading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="admin-panel">
        <div className="admin-login">
          <h3>Painel de Administração</h3>
          <p>Digite a senha para acessar.</p>
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
          />
          <button onClick={handleLogin}>Entrar</button>
          <button onClick={onClose} className="close-btn">Fechar</button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-panel">
      <div className="admin-content">
        <div className="admin-header">
          <h3>Painel de Administração</h3>
          <button onClick={onClose} className="close-btn" aria-label="Fechar painel">✕</button>
        </div>

        <div className="admin-section">
          <h4>Enviar Novo Evento</h4>
          
          <div className="form-group">
            <label>Nome do Evento</label>
            <input
              type="text"
              placeholder="Ex: Caminhada das Mulheres"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Data do Evento</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Arquivo ZIP com Fotos</label>
            <input
              type="file"
              accept=".zip"
              onChange={handleFileSelect}
            />
            {uploadFile && <p className="file-name">{uploadFile.name}</p>}
          </div>

          <button
            onClick={handleUploadEvent}
            disabled={isUploading}
            className="upload-btn"
          >
            {isUploading ? 'Enviando...' : '📤 Enviar Evento'}
          </button>
        </div>

        <div className="admin-section">
          <h4>Eventos Existentes ({events.length})</h4>
          <div className="events-list">
            {events.map((event) => (
              <div key={event.id} className="event-item">
                <div>
                  <p className="event-name">{event.name}</p>
                  <p className="event-meta">{event.date} • {event.photoCount || 0} fotos</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-section">
          <h4>Instruções</h4>
          <ol>
            <li>Prepare um arquivo ZIP contendo todas as fotos do evento</li>
            <li>Nomeie as fotos de forma descritiva (ex: IMG_0001.jpg)</li>
            <li>Preencha o nome e data do evento</li>
            <li>Envie o arquivo ZIP</li>
            <li>O sistema gerará automaticamente miniaturas e mosáico</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default AdminPanel
