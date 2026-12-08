import { useState } from 'react';
import Boton from '../atoms/Boton';

// Mapa interactivo (OpenStreetMap, sin librerías extra): al elegir un punto el mapa se
// centra en él y se muestra el enlace "Cómo llegar" con la ruta en Google Maps.

const MARGEN = 0.006;

export const urlMapa = (punto) =>
  `https://www.openstreetmap.org/export/embed.html?bbox=${punto.lng - MARGEN},${punto.lat - MARGEN},${punto.lng + MARGEN},${punto.lat + MARGEN}&layer=mapnik&marker=${punto.lat},${punto.lng}`;

export const urlComoLlegar = (punto) =>
  `https://www.google.com/maps/dir/?api=1&destination=${punto.lat},${punto.lng}`;

function MapaTienda(props) {
  const [seleccionado, setSeleccionado] = useState(props.puntos[0].id);
  const punto = props.puntos.find((p) => p.id === seleccionado);

  return (
    <section className="card card-body">
      <h3 className="h5 mb-3">{props.titulo || "Dónde estamos"}</h3>

      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="ratio ratio-16x9">
            <iframe
              title={`Mapa de ${punto.nombre}`}
              src={urlMapa(punto)}
              loading="lazy"
              className="border rounded"
            />
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <ul className="list-unstyled mb-3">
            {props.puntos.map((p) => (
              <li key={p.id} className="mb-2">
                <Boton
                  texto={p.nombre}
                  className={p.id === seleccionado ? "btn btn-dark w-100 text-start" : "btn btn-outline-dark w-100 text-start"}
                  onClick={() => setSeleccionado(p.id)}
                />
              </li>
            ))}
          </ul>

          <div aria-live="polite">
            <p className="fw-bold mb-1">{punto.nombre}</p>
            <p className="mb-1"><small>{punto.tipo}</small></p>
            <address className="mb-1">{punto.direccion}</address>
            <p className="mb-2"><small>{punto.horario}</small></p>
            <a href={urlComoLlegar(punto)} target="_blank" rel="noopener noreferrer" className="btn-sonido-vivo d-inline-block text-decoration-none">
              Cómo llegar
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MapaTienda;
