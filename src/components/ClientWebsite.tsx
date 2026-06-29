import React, { useState } from "react";
import { 
  Globe, Award, Leaf, Calculator, HelpCircle, PhoneCall, 
  CheckCircle2, Zap, TrendingUp, User, MapPin, CreditCard, 
  ArrowRight, ShieldCheck, ShoppingCart, Trees
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ClientWebsiteProps {
  onGoToPortal: () => void;
  onGoToAdmin: () => void;
  activeSimulationCustomer: any;
  onSetSimulationCustomer: (c: any) => void;
  customers: any[];
  kpis: any;
  esgMetrics: any;
}

export default function ClientWebsite({
  onGoToPortal,
  onGoToAdmin,
  activeSimulationCustomer,
  onSetSimulationCustomer,
  customers,
  kpis,
  esgMetrics
}: ClientWebsiteProps) {
  const [eligibilitySearch, setEligibilitySearch] = useState("");
  const [eligibilityResult, setEligibilityResult] = useState<string | null>(null);
  
  // Smart Quoting Form
  const [volEstim, setVolEstim] = useState(120);
  const [freqEstim, setFreqEstim] = useState("2x/semaine");
  const [targetSector, setTargetSector] = useState<'menage' | 'entreprise'>('menage');
  const [calculatedRec, setCalculatedRec] = useState<{ name: string; price: number; desc: string; icon: string } | null>(null);

  // Contact simulated form
  const [contactForm, setContactForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [contactSuccess, setContactSuccess] = useState(false);

  // Dakar Neighborhood coverage data
  const COVERAGE_AREAS = [
    { name: "Ngor", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Almadies", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Ouakam", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Dakar Plateau", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Médina", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Fann / Point E", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Yoff", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Keur Gorgi", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Rufisque", status: "Disponible", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { name: "Diamniadio (Ville Nouvelle)", status: "Bientôt disponible", color: "text-amber-600 bg-amber-50 border-amber-100" }
  ];

  const handleCheckEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eligibilitySearch.trim()) return;
    
    const query = eligibilitySearch.toLowerCase();
    const found = COVERAGE_AREAS.find(area => area.name.toLowerCase().includes(query));
    
    if (found) {
      if (found.status === "Disponible") {
        setEligibilityResult(`🎉 Excellente nouvelle ! Le tri sélectif Eco-Tri est actif dans le quartier ${found.name}.`);
      } else {
        setEligibilityResult(`⏳ ${found.name} est actuellement en cours d'étude de déploiement ! Nos triporteurs électriques y arriveront très bientôt.`);
      }
    } else {
      setEligibilityResult(`📍 Votre quartier n'est pas encore sur notre liste active, mais nos équipes étendent notre réseau de collecte tous les mois à Dakar !`);
    }
  };

  const handleEstimateQuote = () => {
    let price = 6000;
    let name = "Pack Basic (Cul-de-sac)";
    let desc = "1 ramassage par semaine avec nos sacs biodégradables de 50L certifiés Eco-Tri fournis.";
    let icon = "⚡";

    if (targetSector === 'entreprise') {
      price = 75000;
      name = "Pack Pro Recyclage";
      desc = "Solutions durables pour bureaux, supérettes et PME. Collecte 2 à 4 fois par semaine, bac roulant de 660L fourni, bordereau de traçabilité verte et bilan carbone annuel inclus.";
      icon = "🏢";
    } else {
      if (volEstim > 200 || freqEstim === "3x/semaine") {
        price = 15000;
        name = "Pack Premium Résidentiel";
        desc = "Notre offre phare de confort suprême. Collecte 3 fois par semaine, bac roulant robuste de 240L, dotation de 50 sacs de tri de rechange par mois + désodorisant de bac mensuel.";
        icon = "🌟";
      } else if (volEstim > 100 || freqEstim === "2x/semaine") {
        price = 9000;
        name = "Pack Standard Résidentiel";
        desc = "L'alliance parfaite de l'écologie et du pragmatisme. Collecte 2 fois par semaine, bac à roulettes de 120L offert + 30 sacs recyclables pour le compostage.";
        icon = "💚";
      }
    }

    setCalculatedRec({ name, price, desc, icon });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(true);
    setTimeout(() => {
      setContactSuccess(false);
      setContactForm({ name: "", email: "", phone: "", message: "" });
    }, 4000);
  };

  // Pre-filled customer cards to toggle as simulation login
  const simAbonnes = customers.slice(0, 4);

  return (
    <div className="space-y-8 bg-white pb-16" id="ecotery-client-landing">
      
      {/* Dynamic Navigation Header for Public Website */}
      <nav className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-gray-150 z-30 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-extrabold text-slate-950 text-xs shadow-md">
            E
          </div>
          <div className="flex flex-col justify-start">
            <div className="flex items-center gap-1 leading-tight">
              <span className="text-slate-900 text-xs font-black tracking-wide">Eco-Tri</span>
              <span className="text-[10px]">🇸🇳</span>
            </div>
            <span className="text-[9px] text-emerald-600 bg-emerald-50 font-semibold px-1 rounded uppercase tracking-wider block mt-0.5">Sénégal Vert</span>
          </div>
        </div>

        {/* Public Navigation links */}
        <div className="hidden md:flex items-center gap-6 text-xs font-bold text-gray-500">
          <a href="#hero-marketing" className="hover:text-emerald-700 transition">Accueil</a>
          <a href="#simulateur-calculator" className="hover:text-emerald-700 transition">Simulateur</a>
          <a href="#tarifs-solutions" className="hover:text-emerald-700 transition">Abonnements</a>
          <a href="#contact-marketing" className="hover:text-emerald-700 transition">Contact Audit</a>
        </div>

        {/* Portal Switching triggers */}
        <div className="flex items-center gap-2">
          <button
            onClick={onGoToAdmin}
            className="px-3.5 py-2 hover:bg-slate-100 text-slate-800 border border-slate-250 rounded-xl text-[11px] font-bold transition cursor-pointer"
          >
            💻 Console Admin
          </button>
          <button
            onClick={onGoToPortal}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold shadow-md shadow-emerald-500/10 transition cursor-pointer"
          >
            🏠 Espace Client (SaaS)
          </button>
        </div>
      </nav>
      
      {/* 1. Hero Dynamic Showcase */}
      <section className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-8 md:p-12 text-white overflow-hidden shadow-xl" id="hero-marketing">
        
        {/* Abstract organic decoration circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl text-emerald-500 opacity-20 pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl text-teal-400 opacity-20 pointer-events-none"></div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md">
              <Trees className="w-4 h-4 animate-bounce" />
              <span>Pionnier de la propreté circulaire au Sénégal</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
              Pour un Dakar Propre, <br /> 
              <span className="text-emerald-400 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300">
                Adoptez le Tri Circulaire
              </span>
            </h1>

            <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-xl">
              <strong>Eco-Tri</strong> digitalise la gestion professionnelle des déchets ménagers, chantiers BTP et commerces. Profitez d'une traçabilité carbone exemplaire, de poubelles modernes connectées et de compostages locaux certifiés.
            </p>

            {/* Quick search input */}
            <form onSubmit={handleCheckEligibility} className="bg-white/10 p-2 rounded-2xl border border-white/10 flex items-center gap-1.5 max-w-md shadow-lg backdrop-blur-xs">
              <MapPin className="w-5 h-5 text-emerald-400 shrink-0 ml-2" />
              <input 
                type="text" 
                value={eligibilitySearch}
                onChange={e => {
                  setEligibilitySearch(e.target.value);
                  setEligibilityResult(null);
                }}
                placeholder="Entrez votre quartier (ex: Almadies, Ngor...)"
                className="bg-transparent border-none text-white focus:outline-none placeholder-gray-400 text-xs flex-1 w-full"
              />
              <button 
                type="submit"
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl text-xs transition duration-150 shrink-0"
              >
                Vérifier
              </button>
            </form>

            <AnimatePresence>
              {eligibilityResult && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-emerald-900/40 border border-emerald-500/40 text-emerald-200 p-3 rounded-xl text-xs font-semibold max-w-md"
                >
                  {eligibilityResult}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                onClick={onGoToPortal}
                className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg hover:shadow-emerald-500/20 shadow-xs transition flex items-center gap-2 cursor-pointer"
              >
                <span>Accéder à l'Espace Client (SaaS)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              
              <a
                href="#simulateur-calculator"
                className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 rounded-xl text-xs transition block"
              >
                Calculer mon Devis Gratuit
              </a>
            </div>

          </div>

          <div className="lg:col-span-5 hidden lg:block">
            {/* Visual simulation of live dashboard mockup */}
            <div className="p-5 bg-slate-900/90 border border-slate-700/60 rounded-2xl shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-400"></span>
                  <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                  <span className="w-3 h-3 rounded-full bg-green-400"></span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">ECOTERY-WMS.LIVE</span>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-800/80 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-semibold">CO2 ÉVITÉ (Tonne)</span>
                    <strong className="text-emerald-400 text-lg font-black">{esgMetrics.co2Avoided || "4.15"} t</strong>
                  </div>
                  <div className="p-3 bg-slate-800/80 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-semibold">COMPOST PRODUIT</span>
                    <strong className="text-teal-400 text-lg font-black">{esgMetrics.compostKg || "1,556"} kg</strong>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-800 rounded-xl border border-slate-700/50 flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-bold text-slate-200">Centre de tri Eco-Tri Dakar</h5>
                    <p className="text-[10px] text-slate-400 mt-1">Sacs biodégradables de tri 100% recyclés</p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>

                <div className="p-3.5 bg-slate-950/40 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Efficacité des Triporteurs</span>
                    <span className="text-emerald-400 font-bold">98.2%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-[98%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </section>

      {/* 2. Interactive Smart Simulator Section */}
      <section className="bg-slate-50 rounded-3xl p-6 md:p-8 border border-gray-150" id="simulateur-calculator">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest block">Simulateur Tarifaire</span>
            <h2 className="text-2xl font-bold text-slate-900">Générez Votre Devis Personnalisé en 2 Clics</h2>
            <p className="text-xs text-gray-500">Choisissez votre situation à Dakar et recevez la recommandation produit & calendrier idéale.</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-4">
            
            {/* Sector switcher */}
            <div className="flex justify-center p-1 bg-slate-100 rounded-xl max-w-sm mx-auto">
              <button
                type="button"
                onClick={() => { setTargetSector('menage'); setCalculatedRec(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold text-center transition ${targetSector === 'menage' ? "bg-white text-emerald-800 shadow-sm" : "text-gray-500"}`}
              >
                🏠 Ménages & Résidentiels
              </button>
              <button
                type="button"
                onClick={() => { setTargetSector('entreprise'); setCalculatedRec(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold text-center transition ${targetSector === 'entreprise' ? "bg-white text-emerald-800 shadow-sm" : "text-gray-500"}`}
              >
                🏢 Entreprises & Bennes BTP
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {targetSector === "menage" ? (
                <>
                  <div>
                    <label className="text-gray-600 font-semibold block mb-1">Volume de déchets par semaine :</label>
                    <select
                      value={volEstim}
                      onChange={e => { setVolEstim(Number(e.target.value)); setCalculatedRec(null); }}
                      className="w-full p-2.5 bg-slate-50 border border-gray-200 rounded-xl font-medium"
                    >
                      <option value="50">50 Litres / semaine (Célibataire / Petit ménage)</option>
                      <option value="120">120 Litres / semaine (Famille Standard 3-5 personnes)</option>
                      <option value="240">240 Litres / semaine (Grand pavillon ou syndic de copropriété)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-gray-600 font-semibold block mb-1">Fréquence de ramassage souhaitée :</label>
                    <select
                      value={freqEstim}
                      onChange={e => { setFreqEstim(e.target.value); setCalculatedRec(null); }}
                      className="w-full p-2.5 bg-slate-50 border border-gray-200 rounded-xl font-medium"
                    >
                      <option value="1x/semaine">1 ramassage par semaine</option>
                      <option value="2x/semaine">2 ramassages par semaine (Conseillé Ngor/Almadies)</option>
                      <option value="3x/semaine">3 ramassages par semaine (Premium)</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="col-span-2 text-center p-3 bg-slate-50 rounded-xl border border-dashed border-gray-200">
                  <p className="text-[11px] text-gray-500">Pour les grosses structures de production, industries commerciales et chantiers du BTP, nous proposons des diagnostics de tri obligatoires et des tarifications de bennes sur-mesure.</p>
                </div>
              )}
            </div>

            <button
              onClick={handleEstimateQuote}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition duration-150"
            >
              Calculer et recommander mon offre Eco-Tri
            </button>

            {calculatedRec && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{calculatedRec.icon}</span>
                    <strong className="text-emerald-950 font-bold">{calculatedRec.name}</strong>
                  </div>
                  <span className="text-emerald-800 font-extrabold text-sm">{calculatedRec.price.toLocaleString()} FCFA / mois</span>
                </div>
                <p className="text-gray-600 leading-relaxed text-[11px]">{calculatedRec.desc}</p>
                <div className="pt-2 border-t border-emerald-100/40 flex justify-end gap-2">
                  <button 
                    onClick={onGoToPortal}
                    className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-500 font-bold rounded-lg text-[10px] shadow-sm"
                  >
                    Souscrire immédiatement
                  </button>
                </div>
              </motion.div>
            )}

          </div>
        </div>
      </section>

      {/* 3. Pricing Matrix Section */}
      <section className="space-y-6" id="tarifs-solutions">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest block">Nos Packs Majeurs</span>
          <h2 className="text-2xl font-bold text-slate-900">Abonnements Sereins pour tous les budgets</h2>
          <p className="text-xs text-gray-500">Tous nos forfaits de tri sélectif sont assortis d'une garantie d'impact et de respect des jours à Dakar.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-white border border-gray-150 p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-500/40 transition relative shadow-xs">
            <div className="space-y-4">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Abonnement Modeste</span>
                <h3 className="font-bold text-gray-800 text-lg leading-tight">Pack Basic</h3>
                <p className="text-[11px] text-gray-400 mt-1">Idéal pour maisons individuelles.</p>
              </div>

              <div className="border-y border-gray-50 py-3">
                <span className="text-gray-500 text-[11px]">Tarif fixe mensuel</span>
                <div className="text-xl font-black text-slate-800 mt-0.5">6 000 FCFA <span className="text-xs font-medium text-gray-400">/mois</span></div>
              </div>

              <ul className="space-y-2 text-xs text-gray-600">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>1 ramassage certifié par semaine</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Dotation de sacs roses de 50L fournie</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Rapport d'éco-compostage semestriel</span>
                </li>
              </ul>
            </div>
            
            <button
              onClick={onGoToPortal}
              className="mt-6 w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition"
            >
              Souscrire en 1 min
            </button>
          </div>

          <div className="bg-emerald-50/20 border-2 border-emerald-500 p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-600 transition relative shadow">
            
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-emerald-600 text-white rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm">
              Recommandé à Dakar
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[9px] font-bold text-emerald-800 uppercase">Le Meilleur Équilibre</span>
                <h3 className="font-bold text-slate-900 text-lg leading-tight">Pack Standard</h3>
                <p className="text-[11px] text-emerald-700/80 mt-1">Parfait pour familles de 3 à 5 personnes.</p>
              </div>

              <div className="border-y border-emerald-500/20 py-3">
                <span className="text-emerald-950 text-[11px]">Tarif fixe mensuel</span>
                <div className="text-xl font-black text-emerald-800 mt-0.5">9 000 FCFA <span className="text-xs font-medium text-emerald-600">/mois</span></div>
              </div>

              <ul className="space-y-2 text-xs text-slate-800">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>2 ramassages certifiés</strong> par semaine</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Poubelle à roulettes robuste 120L</strong> offerte</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>30 sacs de tri biodégradables / mois</span>
                </li>
              </ul>
            </div>
            
            <button
              onClick={onGoToPortal}
              className="mt-6 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-md"
            >
              Souscrire en 1 min
            </button>
          </div>

          <div className="bg-white border border-gray-150 p-6 rounded-2xl flex flex-col justify-between hover:border-emerald-500/40 transition relative shadow-xs">
            <div className="space-y-4">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Confort & Impact Maximum</span>
                <h3 className="font-bold text-gray-800 text-lg leading-tight">Pack Premium</h3>
                <p className="text-[11px] text-gray-400 mt-1">Restauration, villas et grands ménages.</p>
              </div>

              <div className="border-y border-gray-50 py-3">
                <span className="text-gray-500 text-[11px]">Tarif fixe mensuel</span>
                <div className="text-xl font-black text-slate-800 mt-0.5">15 000 FCFA <span className="text-xs font-medium text-gray-400">/mois</span></div>
              </div>

              <ul className="space-y-2 text-xs text-gray-600">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>3 ramassages certifiés</strong> par semaine</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Grande poubelle à roulettes 240L</strong> offerte</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>50 sacs de tri + désodorisation mensuelle</span>
                </li>
              </ul>
            </div>
            
            <button
              onClick={onGoToPortal}
              className="mt-6 w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition"
            >
              Souscrire en 1 min
            </button>
          </div>

        </div>
      </section>

      {/* 4. Emulate Account Quick Switcher (Simulator Personalization) */}
      <section className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-6 shadow-lg border border-slate-800" id="simulateur-personnalise">
        <div className="max-w-2xl mx-auto text-center space-y-2">
          <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 py-1 px-3 rounded-full uppercase tracking-wider">
            ⚙️ EMULATEUR & SIMULATIONS CLIENTS APPRENANTES
          </span>
          <h2 className="text-xl md:text-2xl font-bold">Sélectionnez Votre Profil de Test pour Personnaliser</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Pour voir à quoi ressemble l'espace client (SaaS) d'Eco-Tri et comment nos tournées s'ajustent en temps réel, sélectionnez un de nos abonnés types ci-dessous.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {simAbonnes.map(c => (
            <button
              key={c.id}
              onClick={() => {
                onSetSimulationCustomer(c);
                onGoToPortal();
              }}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition flex flex-col justify-between min-h-[120px] ${
                activeSimulationCustomer?.id === c.id 
                  ? "bg-slate-800 border-emerald-500 text-white shadow-md shadow-emerald-500/10" 
                  : "bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-medium tracking-wider text-slate-400">{c.neighborhood}</span>
                <strong className="text-xs font-bold block truncate">{c.name}</strong>
                <p className="text-[9px] text-slate-400 truncate">{c.activePack}</p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[9px] font-bold text-slate-400">
                <span>📦 {c.type === "menage" ? "Ménage" : "Professionnel"}</span>
                <span className="text-emerald-400">Sélectionner →</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Direct Contact Section */}
      <section className="bg-emerald-950 text-white p-6 md:p-8 rounded-3xl border border-emerald-900/60" id="contact-marketing">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold">Besoin d'un Contrat de Tri Entreprise ?</h3>
            <p className="text-xs text-emerald-200/90 leading-relaxed max-w-lg">
              Nos agents de liaison commerciale Eco-Tri se déplacent chez vous à Dakar pour un audit gratuit de vos volumes de biodéchets, cartons et emballages plastiques.
            </p>

            <div className="space-y-3.5 text-xs text-emerald-100">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-emerald-400" />
                <span>Certification RSE et rapports ESG conformes Loi Sénégal</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Dotation de poubelles industrielles adaptées (120L à 660L)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <PhoneCall className="w-5 h-5 text-emerald-400" />
                <span>Support d'assistance directe : +221 77 645 12 34</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="bg-white p-5 rounded-2xl text-slate-900 text-xs space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Demande d'informations & d'audit gratuit</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-500 font-semibold block mb-1">Votre Nom *</label>
                <input 
                  type="text" 
                  required
                  value={contactForm.name}
                  onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Ex: Babacar Diop"
                  className="w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-slate-800"
                />
              </div>
              <div>
                <label className="text-slate-500 font-semibold block mb-1">Téléphone *</label>
                <input 
                  type="text" 
                  required
                  value={contactForm.phone}
                  onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                  placeholder="Ex: +221 77..."
                  className="w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-500 font-semibold block mb-1">E-mail *</label>
              <input 
                type="email" 
                required
                value={contactForm.email}
                onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="Ex: babacar@orange.sn"
                className="w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-slate-800"
              />
            </div>

            <div>
              <label className="text-slate-500 font-semibold block mb-1">Votre message / secteur d'activité</label>
              <textarea 
                rows={2}
                value={contactForm.message}
                onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Décrivez brièvement vos attentes ou votre localisation à Dakar..."
                className="w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-slate-800"
              />
            </div>

            {contactSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 font-bold border border-emerald-150 rounded-lg text-center animate-pulse">
                ✓ Message envoyé avec succès. Un commercial Eco-Tri vous contactera dans les 2 heures !
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition shadow"
            >
              Envoyer la Demande d'Audit
            </button>
          </form>
        </div>
      </section>

    </div>
  );
}
