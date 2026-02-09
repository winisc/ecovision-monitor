import { useEffect, useState, useMemo } from "react";
import io from "socket.io-client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Toaster, toast } from "sonner";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Camera,
  Activity,
  History,
  AlertTriangle,
  CheckCircle,
  Clock,
  Wifi,
  WifiOff,
  MapPin,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const socket = io("http://localhost:3000");

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function App() {
  const [currentDetection, setCurrentDetection] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Prepare data for the chart (last 20 detections)
  const chartData = useMemo(() => {
    return [...history]
      .reverse()
      .slice(-20)
      .map((item) => ({
        time: item.timestamp ? item.timestamp.split(" ")[1] : "", // Extract HH:MM:SS
        count: item.itens_detectados ? item.itens_detectados.length : 0,
      }));
  }, [history]);

  useEffect(() => {
    socket.on("connect", () => {
      setIsConnected(true);
      toast.success("Conectado ao servidor de monitoramento");
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      toast.error("Conexão perdida com o servidor");
    });

    socket.on("new_detection", (data) => {
      setCurrentDetection(data);
      setHistory((prev) => [data, ...prev]);

      const itemCount = data.itens_detectados
        ? data.itens_detectados.length
        : 0;
      if (itemCount > 0) {
        toast.warning(`Nova detecção: ${itemCount} itens identificados!`, {
          description: data.timestamp,
        });
      } else {
        toast.info("Nova análise recebida: Nenhum lixo detectado.", {
          description: data.timestamp,
        });
      }
    });

    fetch("http://localhost:3000/history")
      .then((res) => res.json())
      .then((data) => setHistory(data))
      .catch((err) => console.error("Erro ao buscar histórico:", err));

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("new_detection");
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10 font-sans selection:bg-indigo-100 overflow-x-hidden">
      <Toaster
        position="top-right"
        theme="light"
        richColors
        toastOptions={{ className: "select-none" }}
      />

      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6 select-none">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-slate-100 rounded-md mt-1">
              <Camera className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
                EcoVision Monitor
              </h1>
              <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">
                Sistema de Monitoramento Ambiental
              </p>
              <div className="flex flex-col mt-2 space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>São Caetano do Sul - SP</span>
                  <span className="text-slate-300">•</span>
                  <span>Rio Ribeirão dos Meninos</span>
                </div>
                <div className="text-[10px] text-slate-400 pl-4.5 uppercase tracking-wide">
                  Câmera: Av Guido Aliberti x Rua Franciso Falzarano
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white border border-slate-200 shadow-sm">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-mono text-slate-600">
                {format(new Date(), "PPpp", { locale: ptBR })}
              </span>
            </div>

            <div
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-md border transition-colors shadow-sm",
                isConnected
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-red-50 border-red-200 text-red-700",
              )}
            >
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  isConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500",
                )}
              />
              <span className="text-xs font-bold uppercase tracking-wide">
                {isConnected ? "Sistema Online" : "Desconectado"}
              </span>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Main Content - Left Column */}
          <div className="xl:col-span-8 space-y-6">
            {/* Live Feed / History View Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="col-span-1 md:col-span-2 bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div className="flex items-center gap-4">
                    <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                      {selectedHistoryItem ? (
                        <>
                          <History className="w-4 h-4 text-indigo-600" />
                          Registro Histórico
                        </>
                      ) : (
                        <>
                          <Activity className="w-4 h-4 text-indigo-600" />
                          Feed em Tempo Real
                        </>
                      )}
                    </h2>
                    {selectedHistoryItem && (
                      <button
                        onClick={() => setSelectedHistoryItem(null)}
                        className="text-xs flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full font-medium hover:bg-indigo-100 transition-colors"
                      >
                        <Activity className="w-3 h-3" />
                        Voltar ao Vivo
                      </button>
                    )}
                  </div>
                  {(selectedHistoryItem || currentDetection) && (
                    <span className="text-xs font-mono text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                      ID:{" "}
                      {(selectedHistoryItem || currentDetection).id ||
                        (selectedHistoryItem || currentDetection)._id ||
                        "N/A"}
                    </span>
                  )}
                </div>

                <div className="p-6">
                  <div className="aspect-video w-full rounded-md overflow-hidden bg-slate-100 border border-slate-200 relative">
                    {(selectedHistoryItem || currentDetection) &&
                    (selectedHistoryItem || currentDetection).imagem_anotada ? (
                      <>
                        <img
                          src={`http://localhost:3000/images/${(
                            selectedHistoryItem || currentDetection
                          ).imagem_anotada
                            .split("\\")
                            .pop()
                            .split("/")
                            .pop()}`}
                          alt={
                            selectedHistoryItem
                              ? "Registro Histórico"
                              : "Detecção em tempo real"
                          }
                          className="w-full h-full object-contain mix-blend-multiply"
                        />
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur text-slate-900 text-xs px-2 py-1 rounded font-mono border border-slate-200 shadow-sm">
                          {(selectedHistoryItem || currentDetection).timestamp}
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                        <WifiOff className="w-12 h-12 mb-4 opacity-50" />
                        <p className="text-sm font-medium">
                          {selectedHistoryItem
                            ? "Imagem não encontrada"
                            : "Aguardando sinal de vídeo..."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Stats Cards */}
              <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between select-none">
                <div>
                  <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                    {selectedHistoryItem
                      ? "Itens Detectados (Histórico)"
                      : "Itens Detectados (Atual)"}
                  </span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-mono font-medium text-slate-900">
                      {(selectedHistoryItem || currentDetection)
                        ?.itens_detectados?.length || 0}
                    </span>
                    <span className="text-sm text-slate-500">objetos</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex gap-2 flex-wrap">
                    {(selectedHistoryItem || currentDetection)?.itens_detectados
                      ?.length > 0 ? (
                      (
                        selectedHistoryItem || currentDetection
                      ).itens_detectados.map((item, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded border border-slate-200"
                        >
                          {typeof item === "object" ? item.objeto : item}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        Nenhum objeto
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between select-none">
                <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                  {selectedHistoryItem
                    ? "Status do Registro"
                    : "Status da Área"}
                </span>
                <div className="mt-4">
                  {(selectedHistoryItem || currentDetection)?.itens_detectados
                    ?.length > 0 ? (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-50 rounded-full border border-red-200">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <p className="text-red-700 font-semibold">
                          Poluição Detectada
                        </p>
                        <p className="text-xs text-red-600/70">
                          Resíduos identificados
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-full border border-slate-200">
                        <Activity className="w-6 h-6 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-slate-600 font-semibold">
                          {selectedHistoryItem ? "Limpo" : "Monitorando..."}
                        </p>
                        <p className="text-xs text-slate-500">
                          {selectedHistoryItem
                            ? "Nenhum resíduo registrado"
                            : "Aguardando análise"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Chart Section */}
            <section className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm select-none">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                    Histórico de Poluição
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Nível de detecção nas últimas 20 ocorrências
                  </p>
                </div>
              </div>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="colorCount"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#ef4444"
                          stopOpacity={0.1}
                        />
                        <stop
                          offset="95%"
                          stopColor="#ef4444"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="time"
                      stroke="#64748b"
                      tick={{
                        fill: "#64748b",
                        fontSize: 11,
                        fontFamily: "Roboto, sans-serif",
                      }}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis
                      stroke="#64748b"
                      tick={{
                        fill: "#64748b",
                        fontSize: 11,
                        fontFamily: "Roboto, sans-serif",
                      }}
                      tickLine={false}
                      axisLine={false}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#e2e8f0",
                        borderRadius: "0.25rem",
                        color: "#1e293b",
                        fontSize: "0.75rem",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                      itemStyle={{ color: "#ef4444" }}
                    />
                    <Area
                      type="step"
                      dataKey="count"
                      stroke="#ef4444"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorCount)"
                      activeDot={{ r: 4, strokeWidth: 0, fill: "#ef4444" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Sidebar - History - Right Column */}
          <div className="xl:col-span-4">
            <aside className="bg-white rounded-lg border border-slate-200 h-full max-h-[calc(100vh-140px)] flex flex-col sticky top-6 shadow-sm">
              <div className="p-4 border-b border-slate-200 bg-slate-50/50 select-none">
                <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-400" />
                  Registro de Detecções
                </h2>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider">
                        Data/Hora
                      </th>
                      <th className="px-4 py-3 font-medium text-xs uppercase tracking-wider text-right">
                        Resíduos
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.length === 0 ? (
                      <tr>
                        <td
                          colSpan={2}
                          className="px-4 py-8 text-center text-slate-400 italic"
                        >
                          Nenhuma detecção registrada.
                        </td>
                      </tr>
                    ) : (
                      history.map((event, index) => (
                        <tr
                          key={index}
                          onClick={() => setSelectedHistoryItem(event)}
                          className={cn(
                            "transition-colors group cursor-pointer",
                            selectedHistoryItem === event ||
                              (selectedHistoryItem &&
                                ((selectedHistoryItem.id &&
                                  event.id &&
                                  selectedHistoryItem.id === event.id) ||
                                  (selectedHistoryItem._id &&
                                    event._id &&
                                    selectedHistoryItem._id === event._id)))
                              ? "bg-indigo-50 hover:bg-indigo-100"
                              : "hover:bg-slate-50",
                          )}
                        >
                          <td className="px-4 py-3">
                            <div className="flex flex-col">
                              <span
                                className={cn(
                                  "font-mono text-xs",
                                  selectedHistoryItem === event
                                    ? "text-indigo-700 font-semibold"
                                    : "text-slate-500",
                                )}
                              >
                                {event.timestamp
                                  ? event.timestamp.split(" ")[1]
                                  : "--:--"}
                              </span>
                              <span className="text-[10px] text-slate-400 uppercase">
                                {event.timestamp
                                  ? event.timestamp.split(" ")[0]
                                  : ""}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span
                              className={cn(
                                "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border",
                                event.itens_detectados &&
                                  event.itens_detectados.length > 0
                                  ? "bg-red-50 text-red-700 border-red-100"
                                  : "bg-slate-50 text-slate-600 border-slate-200",
                              )}
                            >
                              {event.itens_detectados
                                ? event.itens_detectados.length
                                : 0}{" "}
                              DETECTADOS
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-3 border-t border-slate-200 text-center">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                  Fim do registro
                </p>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
