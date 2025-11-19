import React from 'react'
import './EventList.css'

function EventList({ events, onSelectEvent }) {
  return (
    <div className="event-list">
      <h2>Escolha um evento</h2>
      
      {events.length === 0 ? (
        <div className="no-events">
          <p>Nenhum evento disponível no momento.</p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <button
              key={event.id}
              className="event-card"
              onClick={() => onSelectEvent(event)}
              aria-label={`Selecionar evento: ${event.name}`}
            >
              <div className="event-card-image">
                {event.thumbnail ? (
                  <img src={event.thumbnail} alt={event.name} />
                ) : (
                  <div className="event-placeholder">📷</div>
                )}
              </div>
              <div className="event-card-content">
                <h3>{event.name}</h3>
                <p className="event-date">{event.date}</p>
                <p className="event-photos">
                  {event.photoCount || 0} fotos
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default EventList
