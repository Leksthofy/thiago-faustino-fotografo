import React, { useState, useEffect } from 'react'
import './Mosaic.css'

function Mosaic({ url, alt }) {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const img = new Image()
    img.onload = () => setIsLoaded(true)
    img.src = url
  }, [url])

  return (
    <div className="mosaic-container">
      <div className={`mosaic ${isLoaded ? 'loaded' : ''}`}>
        <img src={url} alt={alt} />
      </div>
      <div className="mosaic-overlay" />
    </div>
  )
}

export default Mosaic
