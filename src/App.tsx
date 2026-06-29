import React, { useState, useEffect } from "react";
import { 
  Users, Trash2, Truck, DollarSign, LayoutDashboard, Compass, 
  Settings, Bot, HelpCircle, UserCheck, BarChart3, Package, 
  MessageSquare, AlertTriangle, ShieldCheck, RefreshCw, Languages, FileText, X
} from "lucide-react";

import { 
  CRMLead, Customer, CollectionEvent, TruckRoute, 
  ProductCatalogItem, RentalCatalogItem, Complaint, PaymentLog, DashboardKPIs 
} from "./types";

import KPIDashboard from "./components/KPIDashboard";
import CRMPipeline from "./components/CRMPipeline";
import CustomersManager from "./components/CustomersManager";
import TourneesManager from "./components/TourneesManager";
import CatalogManager from "./components/CatalogManager";
import PortalManager from "./components/PortalManager";
import AICopilot from "./components/AICopilot";
import ClientWebsite from "./components/ClientWebsite";

// Roles list from Section 10 of PRD
const ROLES = [
  { id: "admin", label: "Administrateur", desc: "Configuration générale, KPIs, Comptes, Tournées", badge: "bg-slate-900 text-white" },
  { id: "com", label: "Commercial", desc: "Pipeline prospects, CRM, diagnostic initial", badge: "bg-blue-100 text-blue-800" },
  { id: "sop", label: "Support Client", desc: "Gestion des doléances, litiges, réclamations", badge: "bg-yellow-100 text-yellow-850" },
  { id: "dri", label: "Chauffeur", desc: "Validation pesées balance, photo terrain", badge: "bg-purple-100 text-purple-800" },
  { id: "cli", label: "Client", desc: "Portail client, abonnement, quittances", badge: "bg-emerald-100 text-emerald-800" }
];

export default function App() {
  const [viewMode, setViewMode] = useState<"website" | "app">("website");
  const [activeRole, setActiveRole] = useState<string>("admin");
  const [activeView, setActiveView] = useState<string>("dashboard"); // dashboard, crm, clients, tournees, catalogue, clients-portal, complaints, esg, reports

  // State entities
  const [kpis, setKpis] = useState<DashboardKPIs>({
    prospectsCount: 0,
    conversionRate: 0,
    todayTotalCollections: 0,
    todayCompletedCollections: 0,
    totalWasteCollectedKg: 0,
    activeCustomers: 0,
    revenuesFCFA: 0,
    openComplaints: 0,
    avgResolutionTime: "12 heures",
    productivity: "92%"
  });

  const [leads, setLeads] = useState<CRMLead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [collections, setCollections] = useState<CollectionEvent[]>([]);
  const [routes, setRoutes] = useState<TruckRoute[]>([]);
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);
  const [rentals, setRentals] = useState<RentalCatalogItem[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [payments, setPayments] = useState<PaymentLog[]>([]);
  
  // Simulated stats
  const [neighborhoodData, setNeighborhoodData] = useState<any[]>([]);
  const [historicalStats, setHistoricalStats] = useState<any[]>([]);
  const [esgMetrics, setEsgMetrics] = useState({ co2Avoided: 0, energyKwh: 0, compostKg: 0 });

  // Simulation selected client for client portal tab
  const [activeSimulationCustomer, setActiveSimulationCustomer] = useState<Customer | null>(null);

  // Copilot overlay state
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // 1. Core synchronization functions
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (data.kpis) {
        setKpis(data.kpis);
        setLeads(data.leads || []);
        setPayments(data.payments || []);
        setCollections(data.recentCollections || []);
      }
    } catch (e) {
      console.error("Error loading dashboard KPIs:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      if (data.customers) {
        setCustomers(data.customers);
        // Automatically default portal simulation client if not set
        if (data.customers.length > 0 && !activeSimulationCustomer) {
          setActiveSimulationCustomer(data.customers[0]);
        }
      }
    } catch (e) {
      console.error("Error loading customers:", e);
    }
  };

  const fetchRoutes = async () => {
    try {
      const res = await fetch("/api/routes");
      const data = await res.json();
      if (data.routes) {
        setRoutes(data.routes);
      }
    } catch (e) {
      console.error("Error loading routes:", e);
    }
  };

  const fetchCatalog = async () => {
    try {
      const res = await fetch("/api/catalog");
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
        setRentals(data.rentals);
      }
    } catch (e) {
      console.error("Error loading catalog:", e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      const data = await res.json();
      if (data.totalWeightKg !== undefined) {
        setNeighborhoodData(data.neighborhoods || []);
        setHistoricalStats(data.historicalStats || []);
        setEsgMetrics({
          co2Avoided: data.co2AvoidedTonnes || 0,
          energyKwh: data.energyKwh || 0,
          compostKg: data.compostKg || 0
        });
      }
    } catch (e) {
      console.error("Error loading reports:", e);
    }
  };

  // Run on mount
  useEffect(() => {
    const bootstrap = async () => {
      await fetchDashboardData();
      await fetchCustomers();
      await fetchRoutes();
      await fetchCatalog();
      await fetchReports();
    };
    bootstrap();
  }, []);

  // 2. Action Handlers communicating directly with server

  // CRM: Update Lead fields or status change
  const handleUpdateLead = async (id: string, updatedFields: Partial<CRMLead>) => {
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        // Refresh leads, customers, KPIs
        await fetchDashboardData();
        await fetchCustomers();
      }
    } catch (e) {
      console.error("Error updating lead status:", e);
    }
  };

  // CRM: Create customized new qualified lead
  const handleCreateLead = async (newLead: Partial<CRMLead>) => {
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead)
      });
      if (res.ok) {
        await fetchDashboardData();
      }
    } catch (e) {
      console.error("Error creating prospect lead:", e);
    }
  };

  // Client updates (GPS coordinates, collections calendar configuration)
  const handleUpdateCustomer = async (id: string, updatedFields: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updatedFields } : c));
    // If the active simulation customer was edited, update its state too
    if (activeSimulationCustomer?.id === id) {
      setActiveSimulationCustomer(prev => prev ? { ...prev, ...updatedFields } : null);
    }
    // Simple custom simulation or server-side store fallback can be triggered here
  };

  // Subscribe pack simulation payment
  const handleSubscribePack = async (packParams: { customerId: string; packName: string; price: number; paymentMethod: string }) => {
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(packParams)
      });
      if (res.ok) {
        await fetchCustomers();
        await fetchDashboardData();
      }
    } catch (e) {
      console.error("Error subscribing client:", e);
    }
  };

  // Route Tours management: Create a new truck route
  const handleCreateRoute = async (newRoute: Partial<TruckRoute>) => {
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRoute)
      });
      if (res.ok) {
        await fetchRoutes();
      }
    } catch (e) {
      console.error("Error creating truck route:", e);
    }
  };

  // Collection checklist verification from mobile/chauffeur: validate weight + signatures
  const handleValidateCollection = async (payload: {
    id: string;
    collectedWeightKg: number;
    photoAfter: string;
    signature: string;
    status: 'Complété' | 'Échoué';
  }) => {
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        await fetchDashboardData();
        await fetchReports();
      }
    } catch (e) {
      console.error("Error validating collection checklist:", e);
    }
  };

  // Complaints / Claims reporting
  const handleCreateComplaint = async (complaintParams: Partial<Complaint>) => {
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(complaintParams)
      });
      if (res.ok) {
        const newC = await res.json();
        setComplaints(prev => [newC, ...prev]);
        await fetchDashboardData(); // update open complaints count
      }
    } catch (e) {
      console.error("Error registering complaint ticket:", e);
    }
  };

  // Buying equipments/sacs orders simulation log
  const handleOrderProduct = async (orderParams: { itemName: string; itemPrice: number; quantity: number; method: string }) => {
    // Generate simulated payment log directly
    const generatedPayment: PaymentLog = {
      id: `PAY-${Date.now()}`,
      customerName: activeSimulationCustomer?.name || "Client Visiteur",
      amount: orderParams.itemPrice,
      method: orderParams.method,
      code: `${orderParams.method.toUpperCase().split(' ')[0]}-${Math.floor(10000 + Math.random()*90000)}`,
      status: "Réussi",
      date: new Date().toISOString()
    };
    setPayments(prev => [generatedPayment, ...prev]);
    // update dashboard finances metric
    setKpis(prev => ({ ...prev, revenuesFCFA: prev.revenuesFCFA + orderParams.itemPrice }));
  };

  // Auto-adapt menu items visibility based on current role selection (RBAC emulation!)
  const isViewVisibleForRole = (viewId: string) => {
    if (activeRole === "admin") return true;
    if (activeRole === "com") {
      return ["dashboard", "crm", "catalogue"].includes(viewId);
    }
    if (activeRole === "dri") {
      return ["tournees"].includes(viewId);
    }
    if (activeRole === "sop") {
      return ["dashboard", "clients", "complaints"].includes(viewId);
    }
    if (activeRole === "cli") {
      return ["clients-portal", "catalogue"].includes(viewId);
    }
    return false;
  };

  // Sidebar navigation options
  const MENU_ITEMS = [
    { id: "dashboard", label: "Tableau de Bord", icon: LayoutDashboard },
    { id: "crm", label: "Pipeline CRM", icon: Trash2 },
    { id: "clients", label: "Abonnés Clients", icon: Users },
    { id: "tournees", label: "Tournées & Logistique", icon: Truck },
    { id: "catalogue", label: "Produits & Bennes", icon: Package },
    { id: "clients-portal", label: "Portail Client (SaaS)", icon: Compass }
  ];

  // Auto fallback active view if switched role doesn't have permissions to view it
  useEffect(() => {
    if (!isViewVisibleForRole(activeView)) {
      // Find first visible view for new role
      const firstAvailable = MENU_ITEMS.find(m => isViewVisibleForRole(m.id))?.id || "dashboard";
      setActiveView(firstAvailable);
    }
  }, [activeRole]);

  if (viewMode === "website") {
    return (
      <div className="min-h-screen bg-white font-sans text-gray-900" id="ecotery-website-root">
        <ClientWebsite 
          onGoToPortal={() => {
            setActiveRole("cli");
            setActiveView("clients-portal");
            setViewMode("app");
          }}
          onGoToAdmin={() => {
            setActiveRole("admin");
            setActiveView("dashboard");
            setViewMode("app");
          }}
          activeSimulationCustomer={activeSimulationCustomer}
          onSetSimulationCustomer={setActiveSimulationCustomer}
          customers={customers}
          kpis={kpis}
          esgMetrics={esgMetrics}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-gray-900" id="ecotery-app-root">
      
      {/* 1. Header Toolbar */}
      <header className="bg-slate-900 text-white py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md shrink-0 border-b border-slate-800 z-10">
        
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center font-extrabold text-white text-base shadow shadow-emerald-500/20">
            E
          </div>
          <div>
            <h1 className="text-base font-black tracking-widest text-white flex items-center gap-1.5">
              Eco-Tri 
              <span className="inline-flex items-center text-xs" title="Sénégal" aria-label="Sénégal">🇸🇳</span>
            </h1>
            <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider block">Waste OS • Sénégal</span>
          </div>
        </div>

        {/* Operational info */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-medium text-slate-400">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            <span>Triage Actif : Niayes & Dakar</span>
          </div>
          <div className="border-l border-slate-800 h-4"></div>
          <div>Compostage Valorisé : <strong className="text-slate-200">{(kpis.totalWasteCollectedKg * 0.3).toFixed(0)} kg</strong></div>
        </div>

        {/* Right RBAC role switcher */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs bg-slate-800 p-1.5 rounded-xl border border-slate-700/60 shadow-inner">
            <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value)}
              className="bg-transparent text-white focus:outline-none font-bold text-xs select-none pr-1"
            >
              {ROLES.map(role => (
                <option key={role.id} value={role.id} className="bg-slate-900 text-white font-medium">
                  Rôle : {role.label}
                </option>
              ))}
            </select>
          </div>

          <button 
            onClick={fetchDashboardData}
            title="Rafraîchir les données de l'OS"
            className="p-2 border border-slate-800 bg-slate-800 hover:bg-slate-700 rounded-xl transition text-slate-300 hover:text-white shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button 
            onClick={() => setViewMode("website")}
            title="Retourner vers le site public Eco-Tri"
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition text-white text-xs font-bold shrink-0 cursor-pointer shadow-sm"
          >
            <Compass className="w-4 h-4" />
            <span className="hidden sm:inline">Site Public 🇸🇳</span>
          </button>
        </div>

      </header>

      {/* 2. Main Layout with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Navigation Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-150 shrink-0 hidden md:flex flex-col justify-between py-6 px-4">
          
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-2">Plateforme SaaS</span>
              
              {/* Navigation Menu Links */}
              <nav className="mt-3.5 space-y-1">
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isVisible = isViewVisibleForRole(item.id);
                  if (!isVisible) return null;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveView(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition duration-150 ${
                        activeView === item.id 
                          ? "bg-emerald-600/10 text-emerald-800 border border-emerald-500/20" 
                          : "text-gray-600 hover:bg-gray-50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4.5 h-4.5 ${activeView === item.id ? "text-emerald-700" : "text-gray-400"}`} />
                        <span>{item.label}</span>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Current user role simulation details banner */}
            <div className="p-3 bg-slate-50 border border-gray-150 rounded-xl space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase block tracking-wider">Simulateur Rôle</span>
              <strong className="text-xs font-bold text-slate-800 tracking-wide block">
                {ROLES.find(r => r.id === activeRole)?.label}
              </strong>
              <p className="text-[10px] text-gray-500 tracking-tight leading-relaxed">
                {ROLES.find(r => r.id === activeRole)?.desc}
              </p>
            </div>
          </div>

          {/* Quick legal support links */}
          <div className="text-[10px] text-gray-400 font-medium pl-2">
            <span>Eco-Tri OS v1.0 • Dakar</span>
            <div className="mt-0.5">Français / Wolof</div>
          </div>

        </aside>

        {/* 3. Central Application View Dynamic Area */}
        <main className="flex-1 overflow-y-auto px-6 py-6" id="degle-main-content-scroll">
          
          {loading && (
            <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs py-2 px-4 rounded-xl flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-ping"></span>
              <span>Synchronisation en temps réel avec le serveur Eco-Tri Dakar...</span>
            </div>
          )}

          {/* Mobile view top navigation tabs bar fallback */}
          <div className="md:hidden overflow-x-auto pb-3 mb-4 flex gap-1.5">
            {MENU_ITEMS.map((item) => {
              if (!isViewVisibleForRole(item.id)) return null;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`px-3 py-2 rounded-xl text-center text-xs shrink-0 font-bold ${
                    activeView === item.id ? "bg-emerald-600 text-white" : "bg-white text-gray-600 border border-gray-150"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Dynamic tabs render switch */}
          {activeView === "dashboard" && (
            <KPIDashboard 
              kpis={kpis} 
              payments={payments} 
              recentCollections={collections}
              neighborhoodData={neighborhoodData}
              historicalStats={historicalStats}
              esgMetrics={esgMetrics}
            />
          )}

          {activeView === "crm" && (
            <CRMPipeline 
              leads={leads}
              onUpdateLead={handleUpdateLead}
              onCreateLead={handleCreateLead}
            />
          )}

          {activeView === "clients" && (
            <CustomersManager 
              customers={customers}
              complaints={complaints}
              onResumeCustomer={() => {}}
              onUpdateCustomer={handleUpdateCustomer}
              onCreateComplaint={handleCreateComplaint}
            />
          )}

          {activeView === "tournees" && (
            <TourneesManager 
              routes={routes}
              collections={collections}
              onCreateRoute={handleCreateRoute}
              onValidateCollection={handleValidateCollection}
            />
          )}

          {activeView === "catalogue" && (
            <CatalogManager 
              products={products}
              rentals={rentals}
              onOrderProduct={handleOrderProduct}
            />
          )}

          {activeView === "clients-portal" && (
            <PortalManager 
              customers={customers}
              payments={payments}
              collections={collections}
              complaints={complaints}
              activeSimulationCustomer={activeSimulationCustomer}
              onSetSimulationCustomer={setActiveSimulationCustomer}
              onSubscribePack={handleSubscribePack}
              onCreateComplaint={handleCreateComplaint}
            />
          )}

        </main>

        {/* 4. Floating Intelligent AI Assistant Sidebar */}
        <div className="relative">
          
          {/* AI Copilot launcher button launcher bubble */}
          <button
            onClick={() => setCopilotOpen(!copilotOpen)}
            id="copilot-launcher-bubble"
            title="Ouvrir l'Assistant IA Eco-Tri"
            className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition z-50 cursor-pointer"
          >
            {copilotOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Bot className="w-5 h-5 text-white animate-pulse" />
            )}
          </button>

          <AICopilot 
            isOpen={copilotOpen}
            onClose={() => setCopilotOpen(false)}
            currentContext={{
              view: activeView,
              role: activeRole,
              activeSimulationClientId: activeSimulationCustomer?.id,
              activeSimulationClientPhone: activeSimulationCustomer?.phone,
              prospectsCount: kpis.prospectsCount,
              totalWasteTonnes: (kpis.totalWasteCollectedKg / 1000).toFixed(2),
              revenues: kpis.revenuesFCFA
            }}
          />

        </div>

      </div>

    </div>
  );
}
