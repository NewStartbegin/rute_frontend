import { useState } from 'react';
import RouteSearch from '../components/RouteSearch';
import RouteCard from '../components/RouteCard';

export default function Home() {
  const [routes, setRoutes] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleRoutesFound = (foundRoutes) => {
    setRoutes(foundRoutes);
    setSearched(true);
  };

  return (
    <div className="container pt pb">
      <h1>Rutein - Sistem Informasi Transportasi Kota</h1>
      <p>Temukan rute terbaik, jadwal lengkap, dan harga transparan untuk perjalanan Anda.</p>

      <RouteSearch onRoutesFound={handleRoutesFound} />

      {searched && (
        <div className="mt">
          <h2>Hasil Pencarian ({routes.length} rute ditemukan)</h2>
          {routes.length > 0 ? (
            <div className="grid grid-2">
              {routes.map(route => (
                <RouteCard key={route.id} route={route} />
              ))}
            </div>
          ) : (
            <div className="error">Tidak ada rute ditemukan. Coba cari dengan halte lain.</div>
          )}
        </div>
      )}
    </div>
  );
}
