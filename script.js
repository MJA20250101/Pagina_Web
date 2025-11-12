// Inicializa el mapa centrado en Armenia
let map = L.map('map').setView([4.5339, -75.6811], 13);

// Capas base
const googleSat = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
  maxZoom: 20,
  attribution: '&copy; Google'
}).addTo(map);

const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
});

L.control.layers({
  "OpenStreetMap": osm,
  "Google Earth (Satélite)": googleSat
}).addTo(map);

// Función de estilo para áreas idóneas
function estiloPorClasificacion(feature) {
  const clasif = feature.properties.CLASIFICAC?.trim();
  return clasif === 'Suelo Urbano'
    ? { color: 'red', fillColor: '#FF4D4D', weight: 2, fillOpacity: 0.6 }
    : { color: 'orange', fillColor: '#FFA500', weight: 2, fillOpacity: 0.6 };
}

// Ícono personalizado del guatín
const guatinIcon = L.icon({
  iconUrl: 'Guatin_PopUp.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

// --- CAPA GUATINES ---
L.geoJSON(guatines, {
  pointToLayer: (feature, latlng) => L.marker(latlng, { icon: guatinIcon }),
  onEachFeature: (feature, layer) => {
    const p = feature.properties;
    layer.bindPopup(`
      <div style="text-align:center;">
        <h4><i>${p.scientific || "Dasyprocta punctata"}</i></h4>
        <p><b>Observado:</b> ${p.eventDate?.split("T")[0] || "Sin fecha"}</p>
        <a href="${p.occurrence || "#"}" target="_blank">Ver en iNaturalist</a>
      </div>
    `);
  }
}).addTo(map);

// --- CAPA ÁREA IDÓNEA ---
L.geoJSON(area_idonea, {
  style: estiloPorClasificacion,
  onEachFeature: (f, layer) => {
    layer.bindPopup(`<b>${f.properties.NOMBRE}</b><br>Clasificación: ${f.properties.CLASIFICAC}`);
  }
}).addTo(map);

// --- CAPA SUELO DE PROTECCIÓN ---
L.geoJSON(proteccion, {
  style: { color: 'green', fillColor: '#66FF66', weight: 2, fillOpacity: 0.6 },
  onEachFeature: (f, layer) => {
    layer.bindPopup(`<b>SUELO DE PROTECCIÓN</b><br>Clasificación: Suelo de Protección Urbano`);
  }
}).addTo(map);

// --- LEYENDA ---
const legend = L.control({ position: 'bottomright' });
legend.onAdd = function () {
  const div = L.DomUtil.create('div', 'info legend');
  div.innerHTML = `
    <h4>Categoría de conservación<br>del guatín</h4>
    <div><span style="display:inline-block;width:30px;height:30px;background:#FF4D4D;border:2px solid red;margin-right:5px;"></span>Áreas en Conflicto Urbano</div>
    <div><span style="display:inline-block;width:30px;height:30px;background:#FFA500;border:2px solid orange;margin-right:5px;"></span>Conservación Condicionada</div>
    <div><span style="display:inline-block;width:30px;height:30px;background:#66FF66;border:2px solid green;margin-right:5px;"></span>Conservación Estricta</div>
    <div style="margin-top:8px;"><img src="Guatin_PopUp.png" style="width:20px;height:20px;border-radius:50%;margin-right:8px;">Guatines</div>
  `;
  return div;
};
legend.addTo(map);
