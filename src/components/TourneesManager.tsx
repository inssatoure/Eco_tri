import React, { useState, useRef } from "react";
import { 
  Plus, Calendar, Truck, User, Compass, CheckCircle2, 
  MapPin, ClipboardList, Camera, Edit2, Play, Check, X, Star 
} from "lucide-react";
import { TruckRoute, CollectionEvent } from "../types";

interface TourneesManagerProps {
  routes: TruckRoute[];
  collections: CollectionEvent[];
  onCreateRoute: (newRoute: Partial<TruckRoute>) => void;
  onValidateCollection: (validation: {
    id: string;
    collectedWeightKg: number;
    photoAfter: string;
    signature: string;
    status: 'Complété' | 'Échoué';
  }) => void;
}

const DRIVERS_LIST = ["Pathé Diagne", "Abdou Karim Fall", "Bassirou Gueye", "Lamine Seck"];
const AGENTS_LIST = ["Cheikh Gueye", "Lamine Diop", "Mamadou Sow", "Ibrahima Diallo", "Abdou Diouf"];
const VEHICLE_LIST = [
  "Camion Benne Volvo 18T (DK-4291-AZ)", 
  "Compacteur MAN 12T (DK-8842-BA)", 
  "Camion à compacteur Renault 16T (DK-5512-DF)",
  "Triporteur Électrique Eco-Tri 1.5t"
];

export default function TourneesManager({ 
  routes, 
  collections, 
  onCreateRoute, 
  onValidateCollection 
}: TourneesManagerProps) {
  const [showAddRouteModal, setShowAddRouteModal] = useState(false);
  const [activeDriverView, setActiveDriverView] = useState<string | null>(null);

  // States for confirming collection validation modal
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [collectWeight, setCollectWeight] = useState("15.5");
  const [photoSnap, setPhotoSnap] = useState("");
  const [signatureData, setSignatureData] = useState("");
  const [isDrawing, setIsDrawing] = useState(false);

  // Canvas drawing ref for signature simulation
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Create form state
  const [newRouteForm, setNewRouteForm] = useState({
    name: "",
    driverName: "Pathé Diagne",
    vehicle: "Camion Benne Volvo 18T (DK-4291-AZ)",
    agents: ["Cheikh Gueye"] as string[]
  });

  const handleCreateRouteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateRoute(newRouteForm);
    setShowAddRouteModal(false);
    setNewRouteForm({
      name: "",
      driverName: "Pathé Diagne",
      vehicle: "Camion Benne Volvo 18T (DK-4291-AZ)",
      agents: ["Cheikh Gueye"]
    });
  };

  const handleStartSignature = () => {
    setIsDrawing(true);
  };

  const handleDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1e293b"; // dark slate
    
    if (e.type === "mousedown") {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handleStopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      setSignatureData(canvasRef.current.toDataURL());
    }
  };

  const handleSimulateRandomSignature = () => {
    // Generate simple mock signature base64
    setSignatureData("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");
  };

  const handleSimulatePhotoSnap = () => {
    // Generate mock photo base64 representation
    setPhotoSnap("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");
  };

  const handleConfirmValidation = () => {
    if (selectedCollectionId) {
      onValidateCollection({
        id: selectedCollectionId,
        collectedWeightKg: Number(collectWeight) || 15,
        photoAfter: photoSnap || "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        signature: signatureData || "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        status: 'Complété'
      });
      setSelectedCollectionId(null);
      setPhotoSnap("");
      setSignatureData("");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controls Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Gestion des Tournées & Logistique</h2>
          <p className="text-xs text-gray-500">Planification des bennes, affectation des chauffeurs terrain et pesées</p>
        </div>
        <div className="flex gap-2.5">
          {activeDriverView ? (
            <button
              onClick={() => setActiveDriverView(null)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl shadow transition"
            >
              ⬅️ Retour au Dispatcher
            </button>
          ) : (
            <>
              {/* Force Driver View emulator */}
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    setActiveDriverView(e.target.value);
                  }
                }}
                className="p-2.5 border border-gray-250 bg-white rounded-xl text-xs font-semibold focus:outline-none"
              >
                <option value="">📱 Simuler App Chauffeur...</option>
                {DRIVERS_LIST.map(drv => (
                  <option key={drv} value={drv}>{drv}</option>
                ))}
              </select>

              <button
                onClick={() => setShowAddRouteModal(true)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Créer Tournée
              </button>
            </>
          )}
        </div>
      </div>

      {/* LIST VIEW FOR DISPATCH OPERATORS (MAIN ROADMAP) */}
      {!activeDriverView ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active Routes list */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-50 bg-slate-50/50">
                <span className="font-bold text-gray-800 text-xs uppercase tracking-wider">État des ramassages de Dakar (Aujourd'hui)</span>
              </div>

              <div className="divide-y divide-gray-100">
                {routes.map(route => {
                  const routeCollections = collections.filter(c => c.routeId === route.id);
                  const completedCount = routeCollections.filter(c => c.status === "Complété").length;

                  return (
                    <div key={route.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-emerald-600" />
                          <h4 className="font-bold text-gray-900 text-sm">{route.name}</h4>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            route.status === "En cours" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                          }`}>
                            {route.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 font-medium">
                          <span className="text-gray-600 font-bold">Chauffeur: {route.driverName}</span>
                          <span>Véhicule: {route.vehicle}</span>
                          <span className="text-gray-400">Agents: {route.agents.join(", ")}</span>
                        </div>
                      </div>

                      {/* Progression status stats */}
                      <div className="flex items-center gap-4 text-xs font-semibold">
                        <div>
                          <div className="text-right text-gray-800 font-bold">
                            {completedCount} / {routeCollections.length} collectes validées
                          </div>
                          {/* Minimal Progress Bar */}
                          <div className="w-40 h-2 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <div 
                              style={{ width: `${routeCollections.length > 0 ? (completedCount / routeCollections.length) * 100 : 0}%` }} 
                              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                            ></div>
                          </div>
                        </div>

                        <button
                          onClick={() => setActiveDriverView(route.driverName)}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
                        >
                          <Play className="w-3 h-3 text-emerald-400" />
                          Ouvrir GPS
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          </div>

          {/* Mini-OSM vector illustration showing routes coordination */}
          <div className="bg-white p-5 rounded-2xl border border-gray-150">
            <h4 className="font-bold text-sm text-gray-800 mb-2">Carte Dispatcher GPS</h4>
            <p className="text-xs text-gray-400 mb-4">Vue synthétique géolocalisée des bennes et compacteurs Eco-Tri sur Dakar.</p>
            
            {/* Visual network nodes using standard inline SVG */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl relative p-4 h-72 overflow-hidden flex flex-col justify-between">
              
              {/* Coordinates network overlay illustration */}
              <svg className="absolute inset-0 w-full h-full stroke-1 stroke-slate-800" xmlns="http://www.w3.org/2000/svg">
                <line x1="30" y1="50" x2="180" y2="120" stroke="#059669" strokeWidth="2" strokeDasharray="4" />
                <line x1="180" y1="120" x2="250" y2="210" stroke="#059669" strokeWidth="2" strokeDasharray="4" />
                <line x1="80" y1="190" x2="180" y2="120" stroke="#059669" strokeWidth="2" strokeDasharray="4" />
                <circle cx="30" cy="50" r="4" fill="#ef4444" />
                <circle cx="180" cy="120" r="5" fill="#3b82f6" />
                <circle cx="250" cy="210" r="4" fill="#3b82f6" />
                <circle cx="80" cy="190" r="4" fill="#ef4444" />
              </svg>

              <div className="flex justify-between items-start z-10">
                <span className="text-[10px] font-bold text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
                  DAKAR PENINSULA
                </span>
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
              </div>

              {/* Legend details */}
              <div className="bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg text-[10px] space-y-1 text-slate-300 z-10 max-w-fit">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  <span>Camion Volvo - Almadies</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span>Bennes actives (2)</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      ) : (
        /* DRIVER MOBILE INTERFACE SIMULATION (APP CHAUFFEUR) */
        <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-4 space-y-4">
          
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 -mx-4 -mt-4 text-white">
            <span className="text-[9px] font-bold bg-slate-950/40 px-2.5 py-1 rounded-full text-emerald-200">
              📱 MODE CHAUFFEUR TERRAIN
            </span>
            <h3 className="font-bold text-base mt-2">{activeDriverView}</h3>
            <p className="text-xs text-slate-200 font-medium mt-1">Tournée active : Dakar-Est et Grand Yoff</p>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
            <span className="text-[10px] font-bold text-emerald-400 block pb-1.5 border-b border-slate-900">Équipage Assigné</span>
            <p className="text-slate-300 font-semibold mt-1.5">Véhicule : {VEHICLE_LIST[0]}</p>
            <p className="text-slate-400 mt-1">Sacs et conteneurs d'assistance de tri : Inclus</p>
          </div>

          <h4 className="font-bold text-slate-200 text-xs uppercase tracking-widest mt-2">Feuille de Route à valider</h4>

          {/* Pending / Completed pickups list for driver */}
          <div className="space-y-3">
            {collections.filter(c => c.driverName === activeDriverView).map(coll => (
              <div 
                key={coll.id}
                className={`p-3.5 border rounded-xl flex flex-col justify-between gap-3 ${
                  coll.status === "Complété" 
                    ? "bg-slate-950/40 border-slate-800/80 text-slate-400" 
                    : "bg-slate-950 border-emerald-900/60 text-slate-200 shadow-lg"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-bold">{coll.customerName}</strong>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      coll.status === "Complété" ? "bg-green-950 text-green-300" : "bg-amber-950 text-amber-300"
                    }`}>
                      {coll.status === "Complété" ? "Complété" : "À ramasser"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-1">Quartier: {coll.neighborhood}</p>
                </div>

                {coll.status !== "Complété" ? (
                  <button
                    onClick={() => setSelectedCollectionId(coll.id)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded-lg transition flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Valider le ramassage & Pesée
                  </button>
                ) : (
                  <div className="text-[10px] text-emerald-400 bg-emerald-950/20 p-2 rounded-lg border border-emerald-900/40 space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span>Poids pesé numériquement :</span>
                      <span>{coll.collectedWeightKg} kg</span>
                    </div>
                    <p className="text-slate-500 italic">Signature certifiée enregistrée.</p>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      )}

      {/* --- VALIDATION COLLECTIONS INPUT MODAL --- */}
      {selectedCollectionId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-[24px] overflow-hidden p-5 space-y-4">
            
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-white text-sm">Validation de ramassage</h4>
                <p className="text-xs text-slate-400">Certifiez le dépôt de déchets de l'abonné</p>
              </div>
              <button 
                onClick={() => setSelectedCollectionId(null)}
                className="text-slate-400 p-1 hover:bg-slate-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Collected Weight Input */}
            <div className="space-y-1.5 text-xs">
              <label className="block text-slate-300 font-semibold">Poids pesé (kg, balance Eco-Tri) *</label>
              <input
                type="number"
                value={collectWeight}
                onChange={e => setCollectWeight(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
              />
            </div>

            {/* Photo upload Simulator before / after */}
            <div className="space-y-1.5 text-xs">
              <label className="block text-slate-300 font-semibold">Photo de preuve propreté avant/après</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleSimulatePhotoSnap}
                  className={`p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex flex-col items-center justify-center gap-1.5 transition text-slate-300 ${photoSnap ? 'border-emerald-600' : ''}`}
                >
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <span className="text-[9px] font-bold">Prendre Photo</span>
                </button>
                <div className="bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-[9px] text-slate-400">
                  {photoSnap ? (
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> Image enregistrée
                    </div>
                  ) : "Aucun fichier"}
                </div>
              </div>
            </div>

            {/* Touch Screen Signature Simulation drawing Canvas or preset click */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center pb-1">
                <label className="text-slate-300 font-semibold">Émargement / Signature Client *</label>
                <button
                  onClick={handleSimulateRandomSignature}
                  className="text-[9px] text-emerald-400 font-bold hover:underline"
                >
                  (Autogénérer signature)
                </button>
              </div>

              {/* Signature Canvas container */}
              <div className="bg-white rounded-xl overflow-hidden border border-slate-200">
                <canvas
                  ref={canvasRef}
                  width={340}
                  height={80}
                  onMouseDown={handleStartSignature}
                  onMouseMove={handleDraw}
                  onMouseUp={handleStopDrawing}
                  className="w-full cursor-crosshair bg-slate-50"
                  style={{ display: signatureData && signatureData !== "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" ? 'none' : 'block' }}
                />
                {signatureData && signatureData !== "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==" && (
                  <div className="p-3 bg-slate-200/50 flex flex-col items-center justify-center h-[80px]">
                    <span className="text-[10px] text-emerald-800 font-bold flex items-center gap-1"><Check className="w-4 h-4" /> Signature Tactile Enregistrée !</span>
                    <button onClick={() => setSignatureData("")} className="text-[9px] text-red-600 mt-1 hover:underline">Effacer signature</button>
                  </div>
                )}
              </div>
            </div>

            {/* Validation trigger */}
            <button
              onClick={handleConfirmValidation}
              className="w-full py-3 bg-emerald-600 font-bold text-xs text-slate-950 rounded-xl transition hover:bg-emerald-500 shadow-md"
            >
              Soumettre et Synchroniser
            </button>

          </div>
        </div>
      )}

      {/* --- ADD TOURNEE (CREATION) MODAL --- */}
      {showAddRouteModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl relative border border-gray-150">
            <button 
              onClick={() => setShowAddRouteModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900"
            >
              <X className="w-5 h-5" />
            </button>

            <h4 className="font-bold text-gray-950 text-sm mb-3">Planifier une Tournée de camions</h4>

            <form onSubmit={handleCreateRouteSubmit} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-gray-700 font-bold mb-1">Nom descriptif du circuit *</label>
                <input
                  type="text"
                  required
                  value={newRouteForm.name}
                  onChange={e => setNewRouteForm({ ...newRouteForm, name: e.target.value })}
                  placeholder="Ex: Tournée C - Médina Nord"
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Chauffeur Assigné *</label>
                <select
                  value={newRouteForm.driverName}
                  onChange={e => setNewRouteForm({ ...newRouteForm, driverName: e.target.value })}
                  className="w-full p-2.5 border border-gray-250 bg-white rounded-xl text-xs font-semibold"
                >
                  {DRIVERS_LIST.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Véhicule de Transport *</label>
                <select
                  value={newRouteForm.vehicle}
                  onChange={e => setNewRouteForm({ ...newRouteForm, vehicle: e.target.value })}
                  className="w-full p-2.5 border border-gray-250 bg-white rounded-xl text-xs font-semibold"
                >
                  {VEHICLE_LIST.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Équipage Terrain (Agents chargeurs)</label>
                <p className="text-[10px] text-gray-400 mb-1.5">Maintenez la touche Ctrl (Cmd) pour sélectionner plusieurs agents.</p>
                <select
                  multiple
                  value={newRouteForm.agents}
                  onChange={e => {
                    const selected = Array.from(e.target.selectedOptions, option => (option as HTMLOptionElement).value);
                    setNewRouteForm({ ...newRouteForm, agents: selected });
                  }}
                  className="w-full p-2.5 border border-gray-250 bg-white rounded-xl text-xs h-24"
                >
                  {AGENTS_LIST.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddRouteModal(false)}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-500 shadow-md"
                >
                  Déployer le Camion
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
