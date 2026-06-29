import React, { useState } from "react";
import { 
  Users, Trash2, TrendingUp, DollarSign, Clock, ShieldCheck, 
  BarChart3, Lightbulb, Leaf, Award, Recycle, CheckCircle, Package 
} from "lucide-react";
import { DashboardKPIs, PaymentLog, CollectionEvent } from "../types";

interface KPIDashboardProps {
  kpis: DashboardKPIs;
  payments: PaymentLog[];
  recentCollections: CollectionEvent[];
  neighborhoodData: any[];
  historicalStats: any[];
  esgMetrics: {
    co2Avoided: number;
    energyKwh: number;
    compostKg: number;
  };
}

export default function KPIDashboard({ 
  kpis, 
  payments, 
  recentCollections, 
  neighborhoodData = [], 
  historicalStats = [],
  esgMetrics 
}: KPIDashboardProps) {
  const [activeTab, setActiveTab] = useState<"general" | "esg" | "finance">("general");

  const totalCollectedKg = kpis.totalWasteCollectedKg;

  return (
    <div className="space-y-6">
      
      {/* Tab Navigation header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Tableau de Bord Opérationnel</h2>
          <p className="text-xs text-gray-500">Statistiques à jour - Dakar, Sénégal</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-lg gap-1">
          <button 
            onClick={() => setActiveTab("general")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${activeTab === "general" ? "bg-white text-emerald-800 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          >
            Vue Générale
          </button>
          <button 
            onClick={() => setActiveTab("esg")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${activeTab === "esg" ? "bg-white text-emerald-800 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          >
            🌱 Impact ESG (Écologique)
          </button>
          <button 
            onClick={() => setActiveTab("finance")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${activeTab === "finance" ? "bg-white text-emerald-800 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
          >
            💰 Transactions & Revenus
          </button>
        </div>
      </div>

      {activeTab === "general" && (
        <>
          {/* Main KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Clients Actifs</span>
                <h3 className="text-2xl font-bold mt-1 text-gray-800">{kpis.activeCustomers}</h3>
                <div className="flex items-center gap-1 mt-1 text-xs text-emerald-600">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>+12% ce mois</span>
                </div>
              </div>
              <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Taux Conversion CRM</span>
                <h3 className="text-2xl font-bold mt-1 text-gray-800">{kpis.conversionRate}%</h3>
                <div className="flex items-center gap-1 mt-1 text-xs text-green-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  <span>Opérations qualifiées</span>
                </div>
              </div>
              <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Déchets Collectés</span>
                <h3 className="text-2xl font-bold mt-1 text-gray-800">
                  {(totalCollectedKg / 1000).toFixed(2)} T
                </h3>
                <p className="text-[10px] text-gray-400 mt-1">{totalCollectedKg.toLocaleString()} kg valorisés</p>
              </div>
              <div className="w-11 h-11 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
                <Trash2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Revenus SaaS & Ventes</span>
                <h3 className="text-2xl font-bold mt-1 text-gray-800">
                  {kpis.revenuesFCFA.toLocaleString()} FCFA
                </h3>
                <div className="flex items-center gap-1 mt-1 text-xs text-emerald-600">
                  <span className="font-semibold">OM / Wave / Bank</span>
                </div>
              </div>
              <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Neighborhood Tonnage Bar Chart - Custom Premium SVG */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">Répartition des Collectes par Quartier</h4>
                  <p className="text-xs text-gray-400">Poids total collecté par zone à Dakar (kg)</p>
                </div>
                <div className="flex gap-2 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1 font-semibold">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm inline-block"></span>
                    Ménage et Pro
                  </span>
                </div>
              </div>

              {neighborhoodData && neighborhoodData.length > 0 ? (
                <div className="space-y-4">
                  {neighborhoodData.map((item, i) => {
                    const maxVal = Math.max(...neighborhoodData.map(v => v.weightKg));
                    const percentageWidth = maxVal > 0 ? (item.weightKg / maxVal) * 100 : 0;
                    return (
                      <div key={i} className="flex items-center gap-4">
                        <div className="w-24 text-xs font-semibold text-gray-700 truncate text-left">{item.name}</div>
                        <div className="flex-1 h-7 bg-gray-50 rounded-lg overflow-hidden position-relative flex items-center px-1.5">
                          <div 
                            style={{ width: `${Math.max(percentageWidth, 6)}%` }} 
                            className="bg-gradient-to-r from-emerald-500 to-teal-500 h-5 rounded-md flex items-center justify-end pr-2 transition-all duration-500"
                          >
                            <span className="text-[10px] text-white font-bold">{Math.round(item.weightKg)} kg</span>
                          </div>
                        </div>
                        <div className="w-12 text-right text-xs font-bold text-gray-500">{item.percentage}%</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-400 text-xs">Aucune donnée de collecte disponible.</div>
              )}

              {/* Dakar operational metrics footer info */}
              <div className="mt-5 grid grid-cols-3 gap-4 pt-4 border-t border-gray-50 text-center">
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Productivité Équipe</span>
                  <strong className="text-sm font-bold text-slate-800">{kpis.productivity}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Temps de Résolution</span>
                  <strong className="text-sm font-bold text-slate-800">{kpis.avgResolutionTime}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase">Collectes d'aujourd'hui</span>
                  <strong className="text-sm font-bold text-emerald-600">
                    {kpis.todayCompletedCollections} / {kpis.todayTotalCollections}
                  </strong>
                </div>
              </div>
            </div>

            {/* Support issues & status overview */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-gray-800 text-sm mb-3">Réclamations & Support</h4>
                <p className="text-xs text-gray-500 mb-4">Suivi de la satisfaction et service client de l'OS.</p>

                <div className="space-y-3">
                  <div className="p-3 bg-red-50/60 rounded-xl border border-red-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-red-900 block">Plaintes actives</span>
                      <p className="text-[10px] text-red-600">Requérant une intervention</p>
                    </div>
                    <span className="text-lg font-bold text-red-800 bg-white shadow-sm w-9 h-9 rounded-lg flex items-center justify-center">
                      {kpis.openComplaints}
                    </span>
                  </div>

                  <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-emerald-900 block">Sacs de tri livrés</span>
                      <p className="text-[10px] text-emerald-600">Mois en cours</p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-800 bg-white w-9 h-9 rounded-lg flex items-center justify-center">
                      980
                    </span>
                  </div>
                </div>
              </div>

              {/* Little quote widget representing the operational goal */}
              <div className="mt-4 p-3 bg-slate-900 rounded-xl text-white">
                <div className="flex gap-2 items-start text-emerald-400">
                  <Award className="w-5 h-5 shrink-0" />
                  <div>
                    <span className="text-[11px] uppercase tracking-wider block font-bold text-emerald-300">Objectif Clarté Dakar</span>
                    <p className="text-xs text-slate-300 font-medium">Réduire de 40% les dépôts sauvages en structurant le porte-à-porte.</p>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Monthly Waste evolution graph */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <h4 className="font-bold text-gray-800 text-sm mb-4">Évolution des Déchets Valorisés par Eco-Tri</h4>
            
            <div className="h-48 flex items-end justify-between gap-2 pt-6 pb-2 px-4 bg-slate-950/20 rounded-xl border border-slate-100">
              {historicalStats.map((item, idx) => {
                const maxWeight = Math.max(...historicalStats.map(h => h.poids));
                const heightBar = maxWeight > 0 ? (item.poids / maxWeight) * 80 : 50;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                    <div className="w-full text-center text-[10px] font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition duration-150">
                      {item.poids} kg
                    </div>
                    <div 
                      style={{ height: `${heightBar}%` }}
                      className="w-8 sm:w-12 bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all duration-700 hover:from-teal-500 hover:to-emerald-300 shadow-sm"
                    ></div>
                    <span className="text-[10px] font-semibold text-gray-500 truncate mt-1 w-full text-center">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {activeTab === "esg" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-6 rounded-2xl shadow-md">
            <div className="flex items-center gap-3">
              <Leaf className="w-8 h-8 text-emerald-400 animate-bounce" />
              <div>
                <h3 className="text-lg font-bold">Rapport d'Impact Écologique & ESG</h3>
                <p className="text-xs text-emerald-100/90">La gestion certifiée Eco-Tri contribue concrètement à l'économie circulaire au Sénégal.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase block">CO2 Évité</span>
                  <h4 className="text-3xl font-extrabold mt-2 text-slate-800">{esgMetrics.co2Avoided} tCO₂e</h4>
                  <p className="text-xs text-gray-400 mt-1">Calculé sur la base de la réduction de la fermentation en décharge sauvage d'Mbeubeuss.</p>
                </div>
                <div className="p-3 bg-red-50 text-red-600 rounded-xl font-bold">
                  CO₂
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-500">
                <span>Équivalent de voitures en moins :</span>
                <span className="font-bold text-gray-700">~{Math.round(esgMetrics.co2Avoided * 8)} trajets Dakar-Thiès</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase block">Biogaz & Énergie Virtuelle</span>
                  <h4 className="text-3xl font-extrabold mt-2 text-slate-800">{esgMetrics.energyKwh} kWh</h4>
                  <p className="text-xs text-gray-400 mt-1">Équivalence énergétique générée par fermentation contrôlée du compostage.</p>
                </div>
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                  <Lightbulb className="w-5 h-5 animate-pulse" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-500">
                <span>Alimentation foyers sénégalais :</span>
                <span className="font-bold text-gray-700">~{Math.round(esgMetrics.energyKwh / 45)} foyers / jour</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase block">Amendement Compost</span>
                  <h4 className="text-3xl font-extrabold mt-2 text-slate-800">{esgMetrics.compostKg} kg</h4>
                  <p className="text-xs text-gray-400 mt-1">Compost organique valorisé pour l'agriculture locale (Niayes).</p>
                </div>
                <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                  <Recycle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-500">
                <span>Engrais chimique épargné :</span>
                <span className="font-bold text-gray-700">~{Math.round(esgMetrics.compostKg / 2)} kg</span>
              </div>
            </div>

          </div>

          {/* Senegalese visual Circular Flow graphic */}
          <div className="p-5 bg-white rounded-2xl border border-gray-150">
            <h4 className="font-bold text-sm text-gray-800 mb-3">Boucle Économique Circulaire Eco-Tri</h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center mt-4">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full block mx-auto w-fit mb-2">Phase 1</span>
                <strong className="text-xs block text-gray-800">Ménage / Restaurant</strong>
                <p className="text-[10px] text-gray-400 mt-1">Sacs de tri roses et verts distribués puis triés à la source.</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full block mx-auto w-fit mb-2">Phase 2</span>
                <strong className="text-xs block text-gray-800">Tournée Optimisée</strong>
                <p className="text-[10px] text-gray-400 mt-1">Pesée numérique et signature e-contrat Chauffeur pour validation.</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full block mx-auto w-fit mb-2">Phase 3</span>
                <strong className="text-xs block text-gray-800">Centre de Tri Eco-Tri</strong>
                <p className="text-[10px] text-gray-400 mt-1">Séparation plastique, papier, carton et mélinite organique.</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-150">
                <span className="text-xs font-semibold bg-emerald-600 text-white px-2 py-0.5 rounded-full block mx-auto w-fit mb-2">Phase 4</span>
                <strong className="text-xs block text-emerald-900">Retour à la Terre</strong>
                <p className="text-[10px] text-emerald-700 mt-1">Compostage distribué aux maraîchers locaux à Rufisque.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "finance" && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <h4 className="font-bold text-gray-800 text-sm mb-4">Revenus Récents & Historique Mobile Money</h4>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-gray-500">
                <thead className="text-[10px] uppercase bg-gray-50 text-gray-400 font-bold tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4">ID Transaction</th>
                    <th className="py-2.5 px-4">Client</th>
                    <th className="py-2.5 px-4">Montant (FCFA)</th>
                    <th className="py-2.5 px-4">Méthode</th>
                    <th className="py-2.5 px-4">Code Référence</th>
                    <th className="py-2.5 px-4">Date de Paiement</th>
                    <th className="py-2.5 px-4 text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/80">
                      <td className="py-3 px-4 font-mono font-bold text-gray-900">{p.id}</td>
                      <td className="py-3 px-4 font-semibold text-gray-800">{p.customerName}</td>
                      <td className="py-3 px-4 font-bold text-emerald-700">{p.amount.toLocaleString()} FCFA</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded font-bold text-[10px] ${
                          p.method === "Wave" ? "bg-cyan-100 text-cyan-800" :
                          p.method === "Orange Money" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-800"
                        }`}>
                          {p.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-500">{p.code}</td>
                      <td className="py-3 px-4 text-gray-400">{new Date(p.date).toLocaleString()}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 bg-white rounded-2xl border border-gray-100">
              <h5 className="font-bold text-xs text-gray-800 mb-3">Modèle d'Abonnement Ménages</h5>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500">Pack Cul-de-sac (Basic)</span>
                  <strong className="text-gray-800">6 000 FCFA / mois</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500">Pack Standard</span>
                  <strong className="text-emerald-700">9 000 FCFA / mois</strong>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">Pack Premium</span>
                  <strong className="text-gray-800 font-bold">15 000 FCFA / mois</strong>
                </div>
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-gray-100 flex flex-col justify-between">
              <div>
                <h5 className="font-bold text-xs text-gray-800 mb-3">Équipement Location Bennes Chantiers</h5>
                <p className="text-[11px] text-gray-500">Revenus de location pour gravats BTP sénégalais.</p>
              </div>
              <div className="mt-2 space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-500">Benne 10m³</span>
                  <strong className="text-gray-800">120 000 FCFA / semaine</strong>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">Benne 15m³</span>
                  <strong className="text-gray-800">175 000 FCFA / semaine</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
