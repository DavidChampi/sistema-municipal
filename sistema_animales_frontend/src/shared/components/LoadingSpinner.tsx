import escudoColor from '../../assets/ESCUDO COLOR.png';

export default function LoadingSpinner({
  message = 'Cargando...',
}: {
  message?: string;
}) {
  return (
    <div className="loading-container">
      <div className="loading-logo-shell">
        <span className="loading-logo-ring" />
        <img
          src={escudoColor}
          alt="Municipalidad de San Jeronimo"
          className="loading-logo"
        />
      </div>
      <p className="loading-text">{message}</p>
    </div>
  );
}
