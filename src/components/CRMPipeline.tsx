import React, { useState } from "react";
import { Plus, Check, MessageSquare, Phone, Mail, DollarSign, User, AlertCircle, FileText, ArrowRight, X } from "lucide-react";
import { CRMLead } from "../types";

interface CRMPipelineProps {
  leads: CRMLead[];
  onUpdateLead: (id: string, updatedFields: Partial<CRMLead>) => void;
  onCreateLead: (newLead: Partial<CRMLead>) => void;
}

const COLUMNS = [
  "Nouveau lead",
  "Contacté",
  "Diagnostic",
  "Proposition",
  "Négociation",
  "Gagné",
  "Perdu"
] as const;

export default function CRMPipeline({ leads, onUpdateLead, onCreateLead }: CRMPipelineProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLossModalId, setShowLossModalId] = useState<string | null>(null);
  const [lossReason, setLossReason] = useState("");
  const [showDetailsId, setShowDetailsId] = useState<string | null>(null);
  const [detailNotes, setDetailNotes] = useState("");

  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    type: "menage" as const,
    notes: "",
    value: 15000,
    assignedTo: "Moussa Sarr"
  });

  const handleCreateLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateLead(newLeadForm);
    setShowAddModal(false);
    setNewLeadForm({
      name: "",
      phone: "",
      email: "",
      company: "",
      type: "menage",
      notes: "",
      value: 15000,
      assignedTo: "Moussa Sarr"
    });
  };

  const handleLossSubmit = () => {
    if (showLossModalId && lossReason.trim()) {
      onUpdateLead(showLossModalId, {
        status: "Perdu",
        lossReason: lossReason
      });
      setShowLossModalId(null);
      setLossReason("");
    }
  };

  const handleStatusChange = (id: string, nextStatus: typeof COLUMNS[number]) => {
    if (nextStatus === "Perdu") {
      setShowLossModalId(id);
    } else {
      onUpdateLead(id, { status: nextStatus, lossReason: "" });
    }
  };

  const handleSaveNotes = (id: string) => {
    onUpdateLead(id, { notes: detailNotes });
    setShowDetailsId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top action row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Pipeline de Ventes CRM</h2>
          <p className="text-xs text-gray-500">Suivi et relance des prospects de gestion de déchets</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-md transition duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nouveau Prospect
        </button>
      </div>

      {/* Main Kanban Board Scrollable */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200">
        
        {COLUMNS.map((column) => {
          const columnLeads = leads.filter(l => l.status === column);
          const columnCount = columnLeads.length;
          const totalValue = columnLeads.reduce((sum, l) => sum + l.value, 0);

          return (
            <div key={column} className="w-72 shrink-0 bg-slate-50/70 py-4 px-3 rounded-2xl border border-gray-100 flex flex-col h-[650px]">
              
              {/* Column Header */}
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    column === "Gagné" ? "bg-green-500" :
                    column === "Perdu" ? "bg-red-500" : "bg-emerald-600"
                  }`}></span>
                  <h4 className="font-bold text-sm text-gray-800">{column}</h4>
                </div>
                <span className="text-[10px] font-bold bg-gray-200/80 px-2 py-0.5 rounded-full text-gray-700">
                  {columnCount}
                </span>
              </div>

              {/* Total estimation value */}
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Val: <span className="text-emerald-700 font-bold">{totalValue.toLocaleString()} FCFA</span>
              </div>

              {/* Lead Cards List Container */}
              <div className="flex-1 space-y-3.5 overflow-y-auto pr-1">
                {columnLeads.map((lead) => (
                  <div 
                    key={lead.id}
                    className="bg-white border border-gray-150 p-3.5 rounded-xl shadow-sm hover:shadow-md hover:border-emerald-200 transition duration-150 relative"
                  >
                    
                    {/* Lead Type Pill */}
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      lead.type === "entreprise" ? "bg-blue-50 text-blue-800" : "bg-purple-50 text-purple-800"
                    }`}>
                      {lead.type === "entreprise" ? "🏢 Entreprise" : "🏠 Ménage"}
                    </span>

                    {/* Lead Name & Company */}
                    <h5 className="font-bold text-gray-800 mt-2 text-sm">{lead.name}</h5>
                    {lead.company && (
                      <p className="text-[11px] text-gray-500 font-medium truncate">{lead.company}</p>
                    )}

                    {/* Contact details mini */}
                    <div className="mt-2.5 space-y-1 text-[11px] text-gray-400">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>{lead.phone}</span>
                      </div>
                      {lead.email && (
                        <div className="flex items-center gap-1.5 truncate">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          <span className="truncate">{lead.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Value Badge */}
                    <div className="mt-3.5 flex items-center justify-between pt-2 border-t border-gray-50">
                      <span className="text-[11px] text-emerald-700 font-bold">
                        {lead.value.toLocaleString()} FCFA
                      </span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <User className="w-3 h-3 text-gray-400" />
                        {lead.assignedTo.split(' ')[0]}
                      </span>
                    </div>

                    {/* Loss Reason details if Perdu */}
                    {column === "Perdu" && lead.lossReason && (
                      <div className="mt-2 p-2 bg-red-50 rounded-lg text-[10px] text-red-800 flex gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span><strong>Motif:</strong> {lead.lossReason}</span>
                      </div>
                    )}

                    {/* Interactive workflow selectors */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5 pt-1.5">
                      <button
                        onClick={() => {
                          setShowDetailsId(lead.id);
                          setDetailNotes(lead.notes || "");
                        }}
                        className="py-1 bg-gray-50 hover:bg-gray-100 rounded text-[10px] font-semibold text-gray-600 flex items-center justify-center gap-1 transition"
                      >
                        <FileText className="w-3 h-3" />
                        Notes / Détails
                      </button>

                      {/* Direction arrow to move along pipeline */}
                      {column !== "Gagné" && column !== "Perdu" && (
                        <button
                          onClick={() => {
                            const nextIdx = COLUMNS.indexOf(column) + 1;
                            if (nextIdx < COLUMNS.length) {
                              handleStatusChange(lead.id, COLUMNS[nextIdx]);
                            }
                          }}
                          className="py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold flex items-center justify-center gap-1 transition"
                          title="Faire avancer"
                        >
                          Suivant
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Direct success/loss quick buttons */}
                    {column !== "Gagné" && column !== "Perdu" && (
                      <div className="mt-1.5 flex gap-1.5">
                        <button
                          onClick={() => handleStatusChange(lead.id, "Gagné")}
                          className="flex-1 py-0.5 bg-green-500 hover:bg-green-600 text-white rounded text-[10px] font-bold transition"
                        >
                          Gagné!
                        </button>
                        <button
                          onClick={() => handleStatusChange(lead.id, "Perdu")}
                          className="flex-1 py-0.5 bg-red-100 hover:bg-red-200 text-red-700 rounded text-[10px] font-bold transition"
                        >
                          Perdu
                        </button>
                      </div>
                    )}

                  </div>
                ))}
                
                {columnCount === 0 && (
                  <div className="py-10 text-center text-xs text-gray-400/80 italic">Aucun prospect</div>
                )}
              </div>

            </div>
          );
        })}

      </div>

      {/* --- MODAL ADD PROSPECT --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-40 transition-opacity">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative border border-gray-100 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-150 hover:text-gray-900 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-base font-bold text-gray-900 mb-4">Ajouter un nouveau prospect</h3>
            
            <form onSubmit={handleCreateLeadSubmit} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Nom du Contact *</label>
                <input 
                  type="text" 
                  required
                  value={newLeadForm.name}
                  onChange={e => setNewLeadForm({...newLeadForm, name: e.target.value})}
                  placeholder="Ex: Babacar Seck" 
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Téléphone *</label>
                  <input 
                    type="text" 
                    required
                    value={newLeadForm.phone}
                    onChange={e => setNewLeadForm({...newLeadForm, phone: e.target.value})}
                    placeholder="Ex: +221 77 000 00 00" 
                    className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">E-mail</label>
                  <input 
                    type="email" 
                    value={newLeadForm.email}
                    onChange={e => setNewLeadForm({...newLeadForm, email: e.target.value})}
                    placeholder="Ex: b.seck@gmail.com" 
                    className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Secteur / Nom de l'entreprise</label>
                <input 
                  type="text" 
                  value={newLeadForm.company}
                  onChange={e => setNewLeadForm({...newLeadForm, company: e.target.value})}
                  placeholder="Laissez vide pour particulier (Ménage)" 
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Type de Contrat</label>
                  <select 
                    value={newLeadForm.type}
                    onChange={e => setNewLeadForm({...newLeadForm, type: e.target.value as 'menage' | 'entreprise'})}
                    className="w-full p-2.5 border border-gray-250 rounded-xl bg-white focus:outline-none focus:border-emerald-600"
                  >
                    <option value="menage">🏠 Particulier / Ménage</option>
                    <option value="entreprise">🏢 Entreprise BTP / Institution</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Valeur estimée active (FCFA / mois)</label>
                  <input 
                    type="number" 
                    value={newLeadForm.value}
                    onChange={e => setNewLeadForm({...newLeadForm, value: Number(e.target.value)})}
                    className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Commercial Assigné</label>
                  <select 
                    value={newLeadForm.assignedTo}
                    onChange={e => setNewLeadForm({...newLeadForm, assignedTo: e.target.value})}
                    className="w-full p-2.5 border border-gray-250 rounded-xl bg-white focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Moussa Sarr">Moussa Sarr</option>
                    <option value="Fatou Diallo">Fatou Diallo</option>
                    <option value="Ngozi Ndiaye">Ngozi Ndiaye</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-widest mb-1">Notes diagnostics / Premier contact</label>
                <textarea 
                  rows={3}
                  value={newLeadForm.notes}
                  onChange={e => setNewLeadForm({...newLeadForm, notes: e.target.value})}
                  placeholder="Ex: Souhaite tri à la source. Quartier Keur Gorgi." 
                  className="w-full p-2.5 border border-gray-250 rounded-xl focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 border border-gray-250 rounded-xl text-gray-700 hover:bg-gray-100 transition text-xs font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition text-xs font-semibold shadow-md"
                >
                  Créer le prospect
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* --- MODAL LOSS REASON (MOTIFS DE PERTE) --- */}
      {showLossModalId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl relative border border-gray-150">
            <h4 className="font-bold text-gray-900 text-sm mb-3">Enregistrer le motif de perte</h4>
            <p className="text-xs text-gray-400 mb-4">Afin d'améliorer nos process Eco-Tri, veuillez spécifier pourquoi ce prospect n'a pas signé.</p>
            
            <div className="space-y-3 text-xs">
              <label className="block font-semibold text-gray-700">Raison du refus *</label>
              {[
                "Prix trop élevé",
                "Fournisseur concurrent préféré",
                "Insatisfaction des options de tri",
                "Quartier non encore couvert",
                "Pas d'intérêt actuel pour le SaaS",
                "Autre motif (spécifié dans les notes)"
              ].map((reason, rIdx) => (
                <button
                  key={rIdx}
                  onClick={() => {
                    onUpdateLead(showLossModalId, { status: "Perdu", lossReason: reason });
                    setShowLossModalId(null);
                  }}
                  className="w-full text-left p-2.5 bg-gray-50 hover:bg-emerald-50 rounded-xl text-xs font-medium text-gray-700 border border-gray-150 transition-colors"
                >
                  {reason}
                </button>
              ))}

              <div className="py-2">
                <label className="block font-semibold text-gray-700 mb-1">Autre explication personnalisée :</label>
                <input 
                  type="text"
                  value={lossReason}
                  onChange={e => setLossReason(e.target.value)}
                  placeholder="Spécifiez la raison..." 
                  className="w-full p-2.5 border border-gray-250 rounded-xl text-xs"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowLossModalId(null);
                    setLossReason("");
                  }}
                  className="flex-1 py-2 text-gray-600 bg-gray-100 hover:bg-gray-150 rounded-xl text-xs"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleLossSubmit}
                  className="flex-1 py-2 text-white bg-red-600 hover:bg-red-500 rounded-xl text-xs font-semibold"
                >
                  Valider la perte
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* --- MODAL VIEW DETAILS & EDIT NOTES --- */}
      {showDetailsId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl w-full max-w-md p-5 shadow-2xl relative border border-gray-150">
            <button 
              onClick={() => setShowDetailsId(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900"
            >
              <X className="w-5 h-5" />
            </button>

            <h4 className="font-bold text-gray-900 text-sm mb-3">Historique des échanges & Notes</h4>
            <p className="text-xs text-gray-400 mb-4">Ajoutez des commentaires concernant les appels téléphoniques, visites techniques ou propositions faites au prospect.</p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Notes archivées :</label>
                <textarea 
                  rows={6}
                  value={detailNotes}
                  onChange={e => setDetailNotes(e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:bg-white text-gray-700 leading-relaxed"
                  placeholder="Écrivez le compte rendu de l'appel..."
                />
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowDetailsId(null)}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition"
                >
                  Fermer
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveNotes(showDetailsId)}
                  className="flex-1 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-500 transition"
                >
                  Enregistrer et Sync
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
