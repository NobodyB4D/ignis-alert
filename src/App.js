/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [alertSent, setAlertSent] = useState(false);
  const [activeFilter, setActiveFilter] = useState('todos');
  const [acousticAlarm, setAcousticAlarm] = useState(false);
  const [droneStatus, setDroneStatus] = useState(false);
  const [widgetActive, setWidgetActive] = useState(false);
  const [audioContext, setAudioContext] = useState(null);
  const [oscillator, setOscillator] = useState(null);
  const [leafletReady, setLeafletReady] = useState(false);

  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => setLeafletReady(true);
      document.head.appendChild(script);
    } else {
      setLeafletReady(true);
    }
  }, []);

  useEffect(() => {
    if (!leafletReady || !window.L) return;

    if (!mapRef.current) {
      mapRef.current = window.L.map('map-container', {
        zoomControl: true,
        attributionControl: false
      }).setView([-33.0125, -71.5475], 15);

      window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapRef.current);
    }

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const L = window.L;

    const userIcon = L.divIcon({
      className: 'custom-leaflet-icon',
      html: '<div class="user-location-marker" style="position:static;"><span class="user-pulse"></span>📍 Mi Ubicación</div>',
      iconSize: [120, 40],
      iconAnchor: [60, 20]
    });
    const userMarker = L.marker([-33.0125, -71.5475], { icon: userIcon }).addTo(mapRef.current);
    markersRef.current.push(userMarker);

    if (activeFilter === 'todos' || activeFilter === 'pastizales') {
      const pastizalIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: '<div class="map-marker risk-pastizal" style="position:static; white-space:nowrap;">🔥 Zona Crítica: Pastizal Seco Detectado</div>',
        iconSize: [220, 35],
        iconAnchor: [110, 17]
      });
      const m = L.marker([-33.0095, -71.5425], { icon: pastizalIcon }).addTo(mapRef.current);
      markersRef.current.push(m);
    }

    if (activeFilter === 'todos' || activeFilter === 'basura') {
      const trashIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: '<div class="map-marker risk-trash" style="position:static; white-space:nowrap;">⚠️ Peligro: Microbasural Inflamable</div>',
        iconSize: [210, 35],
        iconAnchor: [105, 17]
      });
      const m = L.marker([-33.0155, -71.5515], { icon: trashIcon }).addTo(mapRef.current);
      markersRef.current.push(m);
    }

    if (activeFilter === 'todos' || activeFilter === 'rutas') {
      const latlngs = [
        [-33.0125, -71.5475],
        [-33.0110, -71.5450],
        [-33.0095, -71.5425]
      ];
      const polyline = L.polyline(latlngs, {
        color: '#2a9d8f',
        weight: 6,
        dashArray: '10, 10',
        opacity: 0.9
      }).addTo(mapRef.current);
      markersRef.current.push(polyline);

      const routeIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: '<div class="escape-way" style="position:static; white-space:nowrap; width:auto;">🏃 Vía de Evacuación Segura</div>',
        iconSize: [180, 35],
        iconAnchor: [90, 17]
      });
      const m = L.marker([-33.0110, -71.5450], { icon: routeIcon }).addTo(mapRef.current);
      markersRef.current.push(m);
    }
  }, [leafletReady, activeFilter]);

  const handlePanicButton = () => {
    setAlertSent(true);
    setTimeout(() => {
      alert("🚨 [IGNIS ALERT] ¡Alerta masiva despachada de inmediato a Central de Bomberos 132 y CONAF!");
    }, 50);
  };

  const toggleAcousticAlarm = () => {
    if (!acousticAlarm) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(950, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setAudioContext(ctx);
      setOscillator(osc);
      setAcousticAlarm(true);
    } else {
      if (oscillator) {
        oscillator.stop();
        oscillator.disconnect();
      }
      setAcousticAlarm(false);
    }
  };

  const handleEmergencyCall = () => {
    window.confirm("☎️ Conectando llamada telefónica directa de respaldo con Bomberos Chile (132)...");
  };

  return (
    <div className={`ignis-container ${widgetActive ? 'widget-mode' : ''}`}>
      <header className="ignis-header">
        <div className="logo-section">
          <span className="pulse-dot"></span>
          <h1>IGNIS ALERT <span className="version-tag">V2.0</span></h1>
        </div>
        <div className="status-badge">
          Enlace Directo: <span className="online-text">Bomberos & CONAF Online</span>
        </div>
      </header>

      <main className="ignis-dashboard">
        <section className="control-panel">
          <div className="card panic-card">
            <h2>🚨 Botón de Pánico Express</h2>
            {!alertSent ? (
              <button className="panic-button" onClick={handlePanicButton}>
                <span className="panic-text">SOS</span>
                <span className="panic-sub">ALERTA INSTANTÁNEA</span>
              </button>
            ) : (
              <div className="alert-active-zone">
                <div className="alert-banner animate-pulse">⚠️ ALERTA ENVIADA</div>
                <p>Ubicación: <strong>Cerros de Viña del Mar</strong></p>
                <p className="status-note">Notificación push despachada a unidades de emergencia.</p>
                <button className="cancel-button" onClick={() => setAlertSent(false)}>Cancelar</button>
              </div>
            )}
          </div>

          <div className="card tools-card">
            <h2>⚡ Controles de Emergencia e Integraciones</h2>
            
            <div className="tool-row">
              <div>
                <h4>Señal Acústica de Rescate</h4>
                <p className="tool-desc">Frecuencia de alta intensidad para rastreo entre humo denso.</p>
              </div>
              <button className={`tool-btn ${acousticAlarm ? 'btn-active' : 'btn-danger'}`} onClick={toggleAcousticAlarm}>
                {acousticAlarm ? 'APAGAR SONIDO' : 'EMITIR PITIDO'}
              </button>
            </div>

            <div className="tool-row">
              <div>
                <h4>Llamada Telefónica de Respaldo</h4>
                <p className="tool-desc">Línea directa de voz por si fallan las redes de datos móviles.</p>
              </div>
              <button className="tool-btn btn-phone" onClick={handleEmergencyCall}>LLAMAR 132</button>
            </div>

            <div className="tool-row">
              <div>
                <h4>Monitoreo Térmico por Drones</h4>
                <p className="tool-desc">Vigilancia aérea activa en la periferia forestal de la comuna.</p>
              </div>
              <button className={`tool-btn ${droneStatus ? 'btn-active-green' : 'btn-neutral'}`} onClick={() => setDroneStatus(!droneStatus)}>
                {droneStatus ? 'DRONES ACTIVOS' : 'CONECTAR DRONES'}
              </button>
            </div>

            <div className="tool-row">
              <div>
                <h4>Acceso Rápido desde Bloqueo</h4>
                <p className="tool-desc">Simular modo widget de pantalla de bloqueo express.</p>
              </div>
              <button className={`tool-btn ${widgetActive ? 'btn-active-orange' : 'btn-neutral'}`} onClick={() => setWidgetActive(!widgetActive)}>
                {widgetActive ? 'MODO WIDGET ACTIVO' : 'PROBAR ACCESO RÁPIDO'}
              </button>
            </div>
          </div>
        </section>

        <section className="map-panel">
          <div className="card map-card">
            <div className="map-header">
              <h2>🗺️ Análisis de Riesgo Predictivo (Geolocalización Real)</h2>
              <div className="filter-bar">
                <button className={activeFilter === 'todos' ? 'filter-active' : ''} onClick={() => setActiveFilter('todos')}>Todos</button>
                <button className={activeFilter === 'pastizales' ? 'filter-active' : ''} onClick={() => setActiveFilter('pastizales')}>Pastizales Secos</button>
                <button className={activeFilter === 'basura' ? 'filter-active' : ''} onClick={() => setActiveFilter('basura')}>Microbasurales</button>
                <button className={activeFilter === 'rutas' ? 'filter-active' : ''} onClick={() => setActiveFilter('rutas')}>Rutas de Escape</button>
              </div>
            </div>

            <div className="mock-map-canvas" id="map-container"></div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;