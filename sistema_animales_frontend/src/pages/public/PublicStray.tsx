import { useState, useEffect } from "react";
import { MapPin, Clock, ExternalLink, CheckCircle, ArrowRight, Loader2 } from "lucide-react";
import Badge from "../../components/public/Badge";
import { strayAnimalService } from "../../features/strayAnimals/services";
import type { StrayAnimal } from "../../features/strayAnimals/services";
export default function PublicStray() {
  const [reportSent, setReportSent] = useState(false);
  const [casos, setCasos] = useState<StrayAnimal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStray = async () => {
      try {
        const response = await strayAnimalService.list({ per_page: 30 });
        setCasos(response.data.data || []);
      } catch (error) {
        console.error("Error fetching stray animals", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStray();
  }, []);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
  };

  const statusColor: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    RESOLVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Pendiente';
      case 'IN_PROGRESS': return 'En atención';
      case 'RESOLVED': return 'Resuelto';
      case 'REJECTED': return 'Rechazado';
      default: return status;
    }
  };

  const extractPhotoUrl = (photosField: any) => {
    if (!photosField) return null;
    if (Array.isArray(photosField) && photosField.length > 0) {
      const first = photosField[0];
      if (typeof first === 'string') {
        try {
          const parsed = JSON.parse(first);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].url || parsed[0].path || parsed[0];
        } catch(e) {}
        if (first.startsWith('http')) return first;
      }
      return first?.url || first?.path || null;
    }
    if (typeof photosField === 'string') {
      if (photosField.startsWith('http')) return photosField;
      try {
        const parsed = JSON.parse(photosField);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].url || parsed[0].path || parsed[0];
      } catch(e) {}
    }
    return null;
  };

  const formattedCasos = casos.map(c => {
    // Buscar la foto real dentro del array de photos del animal callejero
    const realImg = extractPhotoUrl(c.photos);

    return {
      id: c.id,
      code: `CAL-${c.id}`,
      img: realImg || "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop&auto=format",
      zone: c.location,
      desc: c.description || "Animal reportado en la vía pública.",
      reported: formatDate(c.created_at),
      status: c.status,
    }
  });

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-10 w-full">
      <div className="mb-10">
        <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
          Animales callejeros
        </h2>
        <p className="text-muted-foreground text-lg">Reportá un animal en situación de calle o seguí el estado de los casos activos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
        {[
          { label: "Casos activos", value: casos.filter(c => c.status !== 'RESOLVED' && c.status !== 'REJECTED').length.toString(), color: "text-primary" },
          { label: "En atención", value: casos.filter(c => c.status === 'IN_PROGRESS').length.toString(), color: "text-secondary" },
          { label: "Resueltos", value: casos.filter(c => c.status === 'RESOLVED').length.toString(), color: "text-accent" },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-8 text-center shadow-sm">
            <div className={`text-4xl font-serif font-bold mb-2 ${s.color}`}>{s.value}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Casos - 7 cols */}
        <div className="lg:col-span-7">
          <h3 className="text-xl font-serif font-bold text-foreground mb-6">
            Últimos reportes
          </h3>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 size={32} className="animate-spin text-primary" />
            </div>
          ) : formattedCasos.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-10 text-center">
              <p className="text-muted-foreground">No hay reportes recientes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {formattedCasos.map((c) => (
                <div key={c.id} className="bg-card border border-border rounded-3xl overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                  <div className="relative h-44 bg-muted overflow-hidden">
                    <img src={c.img} alt={c.code} className="w-full h-full object-cover" />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <Badge color={statusColor[c.status] || "bg-gray-100 text-gray-700"}>{getStatusLabel(c.status)}</Badge>
                    </div>
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs px-2.5 py-1.5 rounded-lg font-mono font-bold shadow-sm">
                      {c.code}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-primary mb-2 bg-primary/10 w-fit px-2.5 py-1 rounded-lg">
                      <MapPin size={12} /> {c.zone}
                    </div>
                    <p className="text-sm font-medium text-foreground leading-relaxed mb-4 flex-1 line-clamp-3" title={c.desc}>{c.desc}</p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                        <Clock size={12} /> {c.reported}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Formulario reporte - 5 cols */}
        <div className="lg:col-span-5">
          <div className="bg-card border border-border rounded-3xl p-8 sticky top-24 shadow-sm">
            <h3 className="text-xl font-serif font-bold text-foreground mb-2">
              Reportar animal en calle
            </h3>
            <p className="text-sm text-muted-foreground font-medium mb-6">Tu reporte llega directamente a nuestro equipo de rescate municipal.</p>

            {reportSent ? (
              <div className="flex flex-col items-center py-12 gap-4 animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h4 className="text-xl font-bold text-foreground">¡Reporte recibido!</h4>
                <p className="text-sm text-muted-foreground text-center font-medium">
                  Nuestro equipo de Zoonosis fue notificado y revisará el caso a la brevedad. Gracias por tu compromiso.
                </p>
                <button onClick={() => setReportSent(false)} className="mt-4 px-6 py-2.5 bg-muted text-foreground text-sm font-bold rounded-xl hover:bg-border transition-colors">
                  Enviar otro reporte
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-sm text-yellow-800">
                  <strong>Atención:</strong> Para crear un reporte oficial y poder subir fotos, por favor iniciá sesión o registrate en el sistema.
                </div>
                <button
                  onClick={() => window.location.href = '/login'}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-bold hover:brightness-110 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  <ArrowRight size={18} />
                  Ir a Iniciar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
