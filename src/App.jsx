import React, { useState, useEffect } from 'react'
import EventList from './components/EventList'
import EventDetail from './components/EventDetail'
import AdminPanel from './components/AdminPanel'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('events') // 'events', 'event-detail', 'admin'
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [events, setEvents] = useState([])
  const [isAdmin, setIsAdmin] = useState(false)

  // Carregar eventos ao iniciar
  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      const response = await fetch('/eventos/events.json')
      const data = await response.json()
      setEvents(data)
    } catch (error) {
      console.error('Erro ao carregar eventos:', error)
    }
  }

  const handleSelectEvent = (event) => {
    setSelectedEvent(event)
    setCurrentView('event-detail')
  }

  const handleBackToEvents = () => {
    setCurrentView('events')
    setSelectedEvent(null)
  }

  const handleAdminToggle = () => {
    setIsAdmin(!isAdmin)
    if (!isAdmin) {
      setCurrentView('admin')
    } else {
      setCurrentView('events')
    }
  }

  const handleEventUpdated = () => {
    loadEvents()
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">Thiago Faustino fotógrafo</h1>
          <p className="app-subtitle">Memórias eternas</p>
        </div>
        <button 
          className="admin-toggle"
          onClick={handleAdminToggle}
          aria-label="Alternar painel de administração"
        >
          {isAdmin ? '👤' : '⚙️'}
        </button>
      </header>

      <main className="app-main">
        {currentView === 'events' && (
          <EventList 
            events={events} 
            onSelectEvent={handleSelectEvent}
          />
        )}

        {currentView === 'event-detail' && selectedEvent && (
          <EventDetail 
            event={selectedEvent}
            onBack={handleBackToEvents}
          />
        )}

        {currentView === 'admin' && isAdmin && (
          <AdminPanel 
            events={events}
            onEventUpdated={handleEventUpdated}
            onClose={() => {
              setIsAdmin(false)
              setCurrentView('events')
            }}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>Thiago Faustino — © 2025</p>
        <p className="privacy-notice">
          <a href="#privacy">Aviso de Privacidade</a>
        </p>
      </footer>
    </div>
  )
}

export default App
