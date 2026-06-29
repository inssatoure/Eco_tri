import React, { useState } from "react";
import { 
  FileText, Calendar, Plus, MessageSquare, ArrowUpRight, 
  Wallet, Sparkles, Check, Download, AlertTriangle, Send, SendHorizontal, Trash, HelpCircle, X
} from "lucide-react";
import { Customer, PaymentLog, CollectionEvent, Complaint } from "../types";

interface PortalManagerProps {
  customers: Customer[];
  payments: PaymentLog[];
  collections: CollectionEvent[];
  complaints: Complaint[];
  activeSimulationCustomer: Customer | null;
  onSetSimulationCustomer: (c: Customer) => void;
  onSubscribePack: (pack: { customerId: string; packName: string; price: number; paymentMethod: string }) => void;
  onCreateComplaint: (complaint: Partial<Complaint>) => void;
}

const SIMULATED_INVOICES = [
  { id: "FAC-2026-001", month: "Mai 2026", status: "Payé", amount: 9000 },
  { id: "FAC-2026-002", month: "Juin 2026", status: "Payé", amount: 9000 },
  { id: "FAC-2026-003", month: "Juillet 2026 (À venir)", status: "En attente", amount: 9000 }
];

export default function PortalManager({
  customers,
  payments,
  collections,
  complaints,
  activeSimulationCustomer,
  onSetSimulationCustomer,
  onSubscribePack,
  onCreateComplaint
}: PortalManagerProps) {
  
  const [activeTab, setActiveTab] = useState<"sub" | "invoice" | "history" | "claim">("sub");
  
  // Custom smart quote quote assistant simulator
  const [quoteForm, setQuoteForm] = useState({
    name: "",
    phone: "",
    type: "menage",
    volumeEstimatedLitres: "120",
    frequencySelect: "2x/semaine",
  });
  
  const [quoteOutput, setQuoteOutput] = useState<{ packName: string; price: number; description: string } | null>(null);

  // Pack choice state
  const [paymentModalPack, setPaymentModalPack] = useState<{ name: string; price: number } | null>(null);
  const [paymentProvider, setPaymentProvider] = useState("Wave");
  const [paymentFinished, setPaymentFinished] = useState(false);

  // New complaint form
  const [claimForm, setClaimForm] = useState({ title: "", description: "" });
  const [claimSuccess, setClaimSuccess] = useState(false);

  // Calculated properties for simulation client
  const clientCollections = collections.filter(c => c.customerId === activeSimulationCustomer?.id);
  const clientComplaints = complaints.filter(c => c.customerId === activeSimulationCustomer?.id);

  const calculateSmartQuote = () => {
    const vol = Number(quoteForm.volumeEstimatedLitres) || 120;
    const freq = quoteForm.frequencySelect;
    
    let basePrice = 6000;
    let packName = "Pack Basic (Cul-de-sac)";
    let desc = "Idéal pour petits ménages éloignés. 1 ramassage mensuel / hebdomadaire.";

    if (vol > 200 || freq === "3x/semaine" || quoteForm.type === "entreprise") {
      basePrice = 15000;
      packName = "Pack Premium";
      desc = "Le choix tout-compris avec grand bac roulant de 240L, dotation de 50 sacs tri + désodorisation mensuelle.";
    } else if (vol > 100 || freq === "2x/semaine") {
      basePrice = 9000;
      packName = "Pack Standard";
      desc = "Le choix équilibré : ramassage 2x par semaine avec bac 120L fourni et sacs de tri.";
    }

    setQuoteOutput({
      packName,
      price: basePrice,
      description: desc
    });
  };

  const handleSubscribeSubmit = () => {
    if (activeSimulationCustomer && paymentModalPack) {
      onSubscribePack({
        customerId: activeSimulationCustomer.id,
        packName: paymentModalPack.name,
        price: paymentModalPack.price,
        paymentMethod: paymentProvider
      });
      setPaymentFinished(true);
      setTimeout(() => {
        setPaymentFinished(false);
        setPaymentModalPack(null);
      }, 2000);
    }
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSimulationCustomer || !claimForm.title.trim()) return;

    onCreateComplaint({
      customerId: activeSimulationCustomer.id,
      customerName: activeSimulationCustomer.name,
      title: claimForm.title,
      description: claimForm.description,
      priority: "Moyenne"
    });

    setClaimForm({ title: "", description: "" });
    setClaimSuccess(true);
    setTimeout(() => setClaimSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Simulation Selector banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 py-0.5 px-2 rounded">
            🛠️ EMULATEUR PORTAIL CLIENT
          </span>
          <h3 className="text-base font-bold mt-2">
            Connecté en tant que : <strong className="text-emerald-400">{activeSimulationCustomer ? activeSimulationCustomer.name : "Aucun Client Connecté"}</strong>
          </h3>
          <p className="text-xs text-slate-400 mt-1">Interagissez avec le portail en tant qu'abonné pour tester l'intégralité du workflow.</p>
        </div>
        
        <div>
          <select
            value={activeSimulationCustomer?.id || ""}
            onChange={e => {
              const cust = customers.find(c => c.id === e.target.value);
              if (cust) onSetSimulationCustomer(cust);
            }}
            className="p-2.5 border border-slate-705 bg-slate-950 text-white font-bold rounded-xl text-xs focus:outline-none"
          >
            <option value="" disabled>Sélectionner un autre Compte client...</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.neighborhood})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Portal screen display */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-150 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          
          {/* Portal Tabs */}
          <div className="px-5 pt-3 border-b border-gray-50 bg-slate-50/50 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("sub")}
              className={`pb-3 pt-2 text-xs font-bold border-b-2 transition ${activeTab === "sub" ? "border-emerald-600 text-emerald-800" : "border-transparent text-gray-500 hover:text-gray-900"}`}
            >
              💼 Mon Abonnement & Devis
            </button>
            <button
              onClick={() => setActiveTab("invoice")}
              className={`pb-3 pt-2 text-xs font-bold border-b-2 transition ${activeTab === "invoice" ? "border-emerald-600 text-emerald-800" : "border-transparent text-gray-500 hover:text-gray-900"}`}
            >
              🧾 Factures & Reçus
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-3 pt-2 text-xs font-bold border-b-2 transition ${activeTab === "history" ? "border-emerald-600 text-emerald-800" : "border-transparent text-gray-500 hover:text-gray-900"}`}
            >
              📅 Historique de ramassage ({clientCollections.length})
            </button>
            <button
              onClick={() => setActiveTab("claim")}
              className={`pb-3 pt-2 text-xs font-bold border-b-2 transition ${activeTab === "claim" ? "border-emerald-600 text-emerald-800" : "border-transparent text-gray-500 hover:text-gray-900"}`}
            >
              ⚠️ Signaler Réclamation ({clientComplaints.length})
            </button>
          </div>

          <div className="p-5 flex-1">
            
            {/* SUB & DEVIS TAB */}
            {activeTab === "sub" && (
              <div className="space-y-6">
                
                {/* Current Active Sub details */}
                {activeSimulationCustomer && (
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-150 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-800 uppercase">Abonnement Actif</span>
                      <h4 className="font-bold text-slate-800 text-sm mt-1">{activeSimulationCustomer.activePack}</h4>
                      <p className="text-gray-500 font-semibold mt-1">Secteur RAMASSAGE : {activeSimulationCustomer.neighborhood}</p>
                    </div>
                    <span className="font-bold text-emerald-800 bg-white shadow-sm px-3 py-1.5 rounded-lg border border-emerald-200">
                      🟢 Statut: {activeSimulationCustomer.status}
                    </span>
                  </div>
                )}

                {/* Subscribing to pack form list */}
                <div>
                  <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider mb-3">Souscrire à un Pack Eco-Tri</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { name: "Pack Basic", price: 6000, desc: "1 collecte/sem. Fournisseur de sacs certifiés." },
                      { name: "Pack Standard", price: 9000, desc: "2 collectes/sem. Bac standard 120L offert." },
                      { name: "Pack Premium", price: 15000, desc: "3 collectes/sem. Bac 240L + dotation sacs tri." }
                    ].map(pack => (
                      <div key={pack.name} className="p-3.5 border border-gray-150 rounded-xl flex flex-col justify-between hover:border-emerald-500 transition">
                        <div>
                          <strong className="text-xs text-gray-800 font-bold block">{pack.name}</strong>
                          <span className="text-emerald-700 font-extrabold text-sm block mt-1">{pack.price.toLocaleString()} FCFA/mois</span>
                          <p className="text-[10px] text-gray-400 mt-1">{pack.desc}</p>
                        </div>
                        <button
                          onClick={() => setPaymentModalPack({ name: pack.name, price: pack.price })}
                          className="w-full mt-3 py-1.5 bg-emerald-600 text-white font-bold text-[10px] rounded hover:bg-emerald-500 transition shadow-xs"
                        >
                          Choisir
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Simulated Smart Quoting Tool (Devis) */}
                <div className="p-4 bg-slate-50 rounded-xl border border-gray-150">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-amber-500 animate-spin" />
                    <h5 className="font-bold text-gray-800 text-xs">Simulateur de Devis de tri Eco-Tri</h5>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-3">
                    <div>
                      <label className="text-gray-500 block mb-1">Volume de déchets estimé :</label>
                      <select
                        value={quoteForm.volumeEstimatedLitres}
                        onChange={e => setQuoteForm({ ...quoteForm, volumeEstimatedLitres: e.target.value })}
                        className="w-full p-2 bg-white border border-gray-250 rounded-lg text-xs"
                      >
                        <option value="50">50 L / semaine (Petite poubelle)</option>
                        <option value="120">120 L / semaine (Standard)</option>
                        <option value="240">240 L / semaine (Premium)</option>
                        <option value="500">500 L + (BTP / Entreprise)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-gray-500 block mb-1">Fréquence souhaitée :</label>
                      <select
                        value={quoteForm.frequencySelect}
                        onChange={e => setQuoteForm({ ...quoteForm, frequencySelect: e.target.value })}
                        className="w-full p-2 bg-white border border-gray-250 rounded-lg text-xs"
                      >
                        <option value="1x/semaine">1 fois par semaine</option>
                        <option value="2x/semaine">2 fois par semaine</option>
                        <option value="3x/semaine">3 fois par semaine</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-gray-500 block mb-2 opacity-0">Calculer</label>
                      <button
                        type="button"
                        onClick={calculateSmartQuote}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg font-bold text-xs"
                      >
                        Générer Recommandation
                      </button>
                    </div>
                  </div>

                  {quoteOutput && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs space-y-1">
                      <strong className="text-amber-900 block font-bold">💡 Pack Recommandé : {quoteOutput.packName}</strong>
                      <span className="text-emerald-700 font-extrabold text-[13px]">{quoteOutput.price.toLocaleString()} FCFA/mois</span>
                      <p className="text-gray-600 mt-1">{quoteOutput.description}</p>
                    </div>
                  )}

                </div>

              </div>
            )}

            {/* INVOICES TAB */}
            {activeTab === "invoice" && (
              <div className="space-y-4">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Mes quittances mensuelles de ramassage</h4>
                
                <div className="space-y-3">
                  {SIMULATED_INVOICES.map(inv => (
                    <div key={inv.id} className="p-4 bg-gray-50 rounded-xl border border-gray-150 flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <strong className="font-semibold text-gray-700 block">{inv.id}</strong>
                        <span className="text-gray-400">Période: {inv.month}</span>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <strong className="text-gray-800 font-bold">{inv.amount.toLocaleString()} FCFA</strong>
                        <span className="bg-green-100 text-green-800 px-2.5 py-0.5 rounded text-[10px] font-bold">
                          {inv.status}
                        </span>
                        
                        <button
                          onClick={() => alert(`Téléchargement de la facture ${inv.id} simulé!`)}
                          className="p-1 px-2.5 border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 rounded transition text-[10px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" /> Exporter PDF
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* HISTORY TAB */}
            {activeTab === "history" && (
              <div className="space-y-4">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Calendrier de mes ramassages certifiés</h4>
                
                <div className="space-y-3.5">
                  {clientCollections.map(coll => (
                    <div key={coll.id} className="p-3 bg-white border border-gray-150 rounded-xl flex items-center justify-between text-xs shadow-xs">
                      <div>
                        <span className="text-gray-400 block font-mono font-semibold">ID: {coll.id}</span>
                        <div className="font-bold text-slate-800 mt-0.5">Date : {new Date(coll.scheduledDate).toLocaleDateString()}</div>
                        {coll.collectedAt && (
                          <p className="text-[10px] text-gray-400">Heure de passage : {new Date(coll.collectedAt).toLocaleTimeString()}</p>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-slate-500 font-semibold block uppercase text-[9px]">Poids pesé</span>
                        <strong className="text-emerald-700 text-sm font-bold">{coll.collectedWeightKg} kg</strong>
                      </div>
                    </div>
                  ))}

                  {clientCollections.length === 0 && (
                    <div className="py-12 bg-gray-50 rounded-xl text-center text-xs text-gray-400 italic">
                      Aucun ramassage historique enregistré pour ce client. Accédez au module Chauffeur pour simuler un ramassage!
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* COMPLAINTS TAB */}
            {activeTab === "claim" && (
              <div className="space-y-5">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Déposer une nouvelle réclamation</h4>
                
                <form onSubmit={handleClaimSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-gray-500 font-bold mb-1">Titre du désagrément *</label>
                    <input 
                      type="text"
                      required
                      value={claimForm.title}
                      placeholder="Ex: Camion dévié de son itinéraire, canette renversée..."
                      onChange={e => setClaimForm({ ...claimForm, title: e.target.value })}
                      className="w-full p-2.5 bg-white border border-gray-200 rounded-xl focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-500 font-bold mb-1">Rapport & Commentaire *</label>
                    <textarea 
                      rows={3}
                      required
                      value={claimForm.description}
                      placeholder="Indiquez l'heure estimée et les détails pour l'équipe support..."
                      onChange={e => setClaimForm({ ...claimForm, description: e.target.value })}
                      className="w-full p-2.5 bg-white border border-gray-200 rounded-xl focus:border-red-500"
                    />
                  </div>

                  {claimSuccess && (
                    <div className="p-3 bg-green-50 border border-green-150 rounded-xl text-green-900 font-bold text-center">
                      ✓ Votre réclamation a bien été reçue par le centre support Eco-Tri Dakar.
                    </div>
                  )}

                  <button
                    type="submit"
                    className="py-2 px-5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition shadow"
                  >
                    Déclarer le litige
                  </button>
                </form>

                <div className="pt-4 border-t border-gray-50">
                  <h5 className="font-bold text-slate-800 text-xs mb-3">Litiges en cours de résolution</h5>
                  <div className="space-y-2">
                    {clientComplaints.map(claim => (
                      <div key={claim.id} className="p-3 border border-red-100 rounded-xl bg-red-50/50 text-xs flex justify-between items-center">
                        <div>
                          <strong className="text-red-900 block font-bold">{claim.title}</strong>
                          <p className="text-[11px] text-gray-500">{claim.description}</p>
                          {claim.resolutionText && (
                            <div className="mt-2 text-[10px] text-emerald-800 bg-emerald-50 p-2 rounded">
                              <strong>Résolution :</strong> {claim.resolutionText}
                            </div>
                          )}
                        </div>
                        <span className={`px-2.5 py-0.5 rounded font-bold text-[10px] uppercase ${
                          claim.status === "Résolu" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {claim.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Whatsapp direct chat mock sidebar */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-gray-800 text-sm pb-1.5 border-b border-gray-50">👥 Contact & Assistance</h4>
            
            <div className="space-y-3.5">
              <a 
                href="https://wa.me/221770000000" 
                target="_blank" 
                rel="noreferrer"
                className="p-3.5 bg-green-50 hover:bg-green-100 rounded-xl border border-green-200 text-green-900 text-xs block transition"
              >
                <div className="flex gap-2.5 items-center font-bold">
                  <MessageSquare className="w-5 h-5 text-green-600" />
                  <span>Démarrer Chat WhatsApp</span>
                </div>
                <p className="text-[11px] text-green-700 font-medium mt-1">Ligne assistance directe pour corrections d'agenda : +221 77 645 1234</p>
              </a>

              <div className="p-3.5 bg-slate-950 text-slate-100 rounded-xl text-xs space-y-1">
                <div className="flex gap-1.5 items-center font-bold text-amber-400">
                  <Sparkles className="w-4 h-4" />
                  <span>Eco-Tri AI Recommande :</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  "Cher abonné, nous prévoyons un pic de chaleur sur Dakar ce week-end. Pensez à désinfecter vos poubelles de tri biodégradable."
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-[10px] space-y-1 text-gray-500 mt-4">
            <div className="font-bold text-gray-700">Guide rapide de simulation :</div>
            <p>1. Sélectionnez un client de la péninsule.</p>
            <p>2. Modifiez le calendrier ou l'adresse précise.</p>
            <p>3. Payer directement via Wave / OM.</p>
          </div>
        </div>

      </div>

      {/* --- WAVE / ORANGE MONEY PAYMENT PROCESSOR GATEWAY POPUP --- */}
      {paymentModalPack && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white border border-gray-200 w-full max-w-sm rounded-[24px] overflow-hidden shadow-2xl p-5 space-y-5">
            
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Passerelle de Paiement Mobile</h4>
                <p className="text-xs text-gray-500">Abonnement certifié Eco-Tri Sénégal</p>
              </div>
              <button 
                onClick={() => setPaymentModalPack(null)}
                className="text-gray-400 p-1 hover:bg-gray-150 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-gray-50 text-slate-800 rounded-xl space-y-1 text-xs">
              <span className="font-bold text-gray-400 uppercase text-[9px]">Produit :</span>
              <div className="font-bold">{paymentModalPack.name} (SaaS mensuel)</div>
              <strong className="text-emerald-700 text-sm font-extrabold block">{paymentModalPack.price.toLocaleString()} FCFA</strong>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="text-gray-500 font-bold">Sélectionner votre opérateur :</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaymentProvider("Wave")}
                  className={`py-3.5 rounded-xl text-center font-bold border transition ${paymentProvider === "Wave" ? "bg-cyan-50 border-cyan-400 text-cyan-800" : "bg-white text-gray-600 hover:bg-gray-50"}`}
                >
                  🌊 Wave
                </button>
                <button
                  onClick={() => setPaymentProvider("Orange Money")}
                  className={`py-3.5 rounded-xl text-center font-bold border transition ${paymentProvider === "Orange Money" ? "bg-orange-50 border-orange-400 text-orange-850" : "bg-white text-gray-600 hover:bg-gray-50"}`}
                >
                  🍊 Orange Money
                </button>
              </div>
            </div>

            {paymentFinished ? (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-150 font-bold text-emerald-900 text-xs text-center flex items-center justify-center gap-1.5 duration-200">
                <Check className="w-5 h-5 text-emerald-600" /> Paiement validé avec succès !
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={handleSubscribeSubmit}
                  className="w-full py-2.5 bg-emerald-600 text-white hover:bg-emerald-500 font-bold text-xs rounded-xl shadow-md transition"
                >
                  Confirmer le transfert ({paymentModalPack.price.toLocaleString()} FCFA)
                </button>
                <p className="text-[10px] text-gray-400 text-center font-semibold">Garantie par Wave & Orange Money Biz API Sénégal.</p>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
