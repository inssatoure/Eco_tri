import React, { useState } from "react";
import { 
  Search, Shield, MapPin, Calendar, Clock, AlertTriangle, 
  Settings, Check, X, CreditCard, ChevronRight, MessageSquare, AlertCircle, Plus 
} from "lucide-react";
import { Customer, Complaint } from "../types";

interface CustomersManagerProps {
  customers: Customer[];
  complaints: Complaint[];
  onResumeCustomer: (id: string) => void;
  onUpdateCustomer: (id: string, updatedFields: Partial<Customer>) => void;
  onCreateComplaint: (complaint: Partial<Complaint>) => void;
}

const NEIGHBORHOODS_COORDS: Record<string, { lat: number; lng: number }> = {
  "Ngor": { lat: 14.7475, lng: -17.5147 },
  "Almadies": { lat: 14.7501, lng: -17.5212 },
  "Dakar Plateau": { lat: 14.6672, lng: -17.4344 },
  "Médina": { lat: 14.6854, lng: -17.4475 },
  "Rufisque": { lat: 14.7645, lng: -17.3712 },
  "Fann": { lat: 14.7001, lng: -17.4811 },
  "Yoff": { lat: 14.7612, lng: -17.4722 },
  "Keur Gorgi": { lat: 14.7121, lng: -17.4691 },
  "Parcelles Assainies": { lat: 14.7891, lng: -17.4422 }
};

const CALENDAR_OPTIONS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export default function CustomersManager({ 
  customers, 
  complaints, 
  onUpdateCustomer,
  onCreateComplaint 
}: CustomersManagerProps) {
  const [activeTab, setActiveTab] = useState<"menage" | "entreprise">("menage");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Edit states
  const [editCalendar, setEditCalendar] = useState<string[]>([]);
  const [editNeighborhood, setEditNeighborhood] = useState("");
  const [editAddress, setEditAddress] = useState("");

  // Complaint form state
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    title: "",
    priority: "Moyenne" as "Basse" | "Moyenne" | "Haute",
    description: ""
  });

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const filteredCustomers = customers.filter(c => {
    const matchesTab = c.type === activeTab;
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.phone.includes(searchQuery) ||
                          c.neighborhood.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleOpenEdit = (customer: Customer) => {
    setSelectedCustomerId(customer.id);
    setEditCalendar(customer.collectionCalendar || []);
    setEditNeighborhood(customer.neighborhood);
    setEditAddress(customer.address);
  };

  const handleToggleDay = (day: string) => {
    setEditCalendar(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort((a,b) => CALENDAR_OPTIONS.indexOf(a) - CALENDAR_OPTIONS.indexOf(b))
    );
  };

  const handleSaveCustomerUpdates = () => {
    if (!selectedCustomerId) return;
    const updatedGps = NEIGHBORHOODS_COORDS[editNeighborhood] || { lat: 14.7121, lng: -17.4691 };
    
    onUpdateCustomer(selectedCustomerId, {
      collectionCalendar: editCalendar,
      neighborhood: editNeighborhood,
      address: editAddress,
      gps: updatedGps
    });
    setSelectedCustomerId(null);
  };

  const handleAddComplaintSubmit = (customer: Customer) => {
    if (!complaintForm.title.trim()) return;
    onCreateComplaint({
      customerId: customer.id,
      customerName: customer.name,
      title: complaintForm.title,
      priority: complaintForm.priority,
      description: complaintForm.description
    });
    setComplaintForm({ title: "", priority: "Moyenne", description: "" });
    setShowComplaintModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Search and Tabs Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        
        {/* Toggle Double Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("menage")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeTab === "menage" ? "bg-white text-emerald-800 shadow-xs" : "text-gray-500 hover:text-gray-800"}`}
          >
            🏠 Ménages (Particuliers)
          </button>
          <button
            onClick={() => setActiveTab("entreprise")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${activeTab === "entreprise" ? "bg-white text-emerald-800 shadow-xs" : "text-gray-500 hover:text-gray-800"}`}
          >
            🏢 Entreprises & BTP
          </button>
        </div>

        {/* Search */}
        <div className="relative text-xs w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, téléphone, quartier..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Customer Profiles List Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 bg-slate-50/50 flex items-center justify-between">
              <span className="font-bold text-gray-800 text-xs uppercase tracking-wider">Liste des abonnés Eco-Tri</span>
              <span className="text-[10px] font-bold text-gray-500">{filteredCustomers.length} abonnés actifs</span>
            </div>

            <div className="divide-y divide-gray-100">
              {filteredCustomers.map(customer => {
                const customerComplaints = complaints.filter(c => c.customerId === customer.id);
                const unresolvedComplaints = customerComplaints.filter(c => c.status !== "Résolu").length;

                return (
                  <div 
                    key={customer.id}
                    className="p-4 hover:bg-slate-50/60 transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer"
                    onClick={() => handleOpenEdit(customer)}
                  >
                    
                    {/* Customer overview */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm font-bold text-gray-800">{customer.name}</strong>
                        <span className="text-[9px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                          {customer.status}
                        </span>
                        {unresolvedComplaints > 0 && (
                          <span className="text-[9px] font-bold px-2 py-0.5 bg-red-100 text-red-800 rounded-full flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                            {unresolvedComplaints} Récl.
                          </span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 font-medium">
                        <span className="text-gray-500 font-semibold">{customer.phone}</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {customer.neighborhood} ({customer.address})
                        </span>
                      </div>
                    </div>

                    {/* Subscription active pack & calendar info */}
                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-right hidden sm:block">
                        <span className="text-[10px] font-semibold text-gray-400 uppercase">Pack Actif</span>
                        <div className="font-bold text-gray-800">{customer.activePack}</div>
                        <div className="text-[10px] text-emerald-600 flex items-center gap-1 justify-end font-semibold">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{customer.collectionCalendar.join(", ")}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                    </div>

                  </div>
                );
              })}

              {filteredCustomers.length === 0 && (
                <div className="py-12 text-center text-xs text-gray-400 italic">Aucun abonné trouvé. Utilisez le CRM pour valider un Prospect !</div>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Detail & Settings Sidebar Panel */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm">
          {selectedCustomer ? (
            <div className="space-y-5">
              
              <div className="pb-3 border-b border-gray-100 flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">Paramètres Abonné</h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">Configuration GPS, adresse & calendrier de collecte</p>
                </div>
                <button 
                  onClick={() => setSelectedCustomerId(null)}
                  className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-900 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* General info */}
              <div className="text-xs space-y-1">
                <span className="text-[11px] text-gray-400 font-bold uppercase block tracking-wider">Identifiant Client</span>
                <span className="font-mono font-bold text-gray-700 bg-gray-50 px-2 py-1 rounded block w-fit">{selectedCustomer.id}</span>
              </div>

              {/* Address Edit */}
              <div className="space-y-2 text-xs">
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest">Secteur / Quartier Sénégal</label>
                <select 
                  value={editNeighborhood}
                  onChange={e => setEditNeighborhood(e.target.value)}
                  className="w-full p-2.5 border border-gray-250 bg-white rounded-xl focus:border-emerald-600 text-xs font-semibold"
                >
                  {Object.keys(NEIGHBORHOODS_COORDS).map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>

                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-3">Adresse physique précise</label>
                <input 
                  type="text" 
                  value={editAddress}
                  onChange={e => setEditAddress(e.target.value)}
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                  placeholder="Ex: Villa 42, en face de l'école..."
                />
              </div>

              {/* Interactive Virtual Dakar GPS Coordinate Map */}
              <div className="bg-slate-50 border border-gray-150 rounded-xl p-3 text-xs">
                <span className="text-[10px] font-bold text-gray-400 block uppercase">Simulateur GPS Local</span>
                
                <div className="mt-2 text-[11px] space-y-1 text-slate-700">
                  <div className="flex justify-between font-mono font-semibold">
                    <span>Latitude:</span>
                    <span className="text-emerald-700">{editNeighborhood && NEIGHBORHOODS_COORDS[editNeighborhood]?.lat}</span>
                  </div>
                  <div className="flex justify-between font-mono font-semibold">
                    <span>Longitude:</span>
                    <span className="text-emerald-700">{editNeighborhood && NEIGHBORHOODS_COORDS[editNeighborhood]?.lng}</span>
                  </div>
                </div>

                {/* Minimalist interactive coordinate display widget */}
                <div className="relative h-20 bg-slate-100 rounded-lg overflow-hidden border border-gray-250 flex items-center justify-center mt-2.5">
                  <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] opacity-60"></div>
                  <div className="flex flex-col items-center z-10 text-[10px] text-gray-400 font-bold">
                    <MapPin className="w-5 h-5 text-red-500 animate-bounce" />
                    <span>Dakar Marker ({editNeighborhood})</span>
                  </div>
                </div>
              </div>

              {/* Calendar editing checkboxes */}
              <div className="space-y-2 text-xs">
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest">Plan de Collecte Mensuel</label>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {CALENDAR_OPTIONS.map(day => {
                    const isSelected = editCalendar.includes(day);
                    return (
                      <button
                        key={day}
                        onClick={() => handleToggleDay(day)}
                        className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold text-left transition ${
                          isSelected 
                            ? "bg-emerald-50 border-emerald-500 text-emerald-800" 
                            : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action save & Create complaint */}
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleSaveCustomerUpdates}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  Enregistrer les modifications
                </button>

                <button
                  type="button"
                  onClick={() => setShowComplaintModal(true)}
                  className="w-full py-2 bg-red-50 hover:bg-red-100 border border-red-150 text-red-700 rounded-xl text-xs font-semibold transition"
                >
                  Déclarer une Réclamation
                </button>
              </div>

            </div>
          ) : (
            <div className="py-20 text-center text-gray-400 text-xs flex flex-col items-center justify-center gap-3">
              <Settings className="w-8 h-8 text-gray-300" />
              <p>Sélectionnez un abonné dans la liste de gauche pour configurer son adresse GPS ou modifier son calendrier de ramassage.</p>
            </div>
          )}
        </div>

      </div>

      {/* --- ADD COMPLAINT (RECLAMATIONS) MODAL --- */}
      {selectedCustomer && showComplaintModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-45">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl relative border border-gray-150">
            <button 
              onClick={() => setShowComplaintModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900"
            >
              <X className="w-5 h-5" />
            </button>

            <h4 className="font-bold text-gray-900 text-sm mb-1">Nouvelle réclamation</h4>
            <p className="text-xs text-gray-400 mb-4 truncate">Client : {selectedCustomer.name}</p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Sujet de la réclamation *</label>
                <input 
                  type="text"
                  required
                  value={complaintForm.title}
                  onChange={e => setComplaintForm({ ...complaintForm, title: e.target.value })}
                  placeholder="Ex: Retard camion, sac de tri manquant..."
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Priorité</label>
                <select
                  value={complaintForm.priority}
                  onChange={e => setComplaintForm({ ...complaintForm, priority: e.target.value as any })}
                  className="w-full p-2.5 border border-gray-250 rounded-xl bg-white"
                >
                  <option value="Basse">🟢 Basse (Sacs additionnels)</option>
                  <option value="Moyenne">🟡 Moyenne (Retard de ramassage)</option>
                  <option value="Haute">🔴 Haute (Conteneur saturé / Odeurs)</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Message d'explications précises :</label>
                <textarea
                  rows={4}
                  value={complaintForm.description}
                  onChange={e => setComplaintForm({ ...complaintForm, description: e.target.value })}
                  placeholder="Détaillez le problème rencontré par l'abonné..."
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowComplaintModal(false)}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => handleAddComplaintSubmit(selectedCustomer)}
                  className="flex-1 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-500 shadow-md"
                >
                  Enregistrer l'incident
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
