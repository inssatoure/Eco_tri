import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Initialize express
const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" })); // allow image/signature uploads

// Data file path for simple persistence
const DB_PATH = path.join(process.cwd(), "database.json");

// Initial mock data mirroring Senegal waste operations
const DEFAULT_DB = {
  leads: [
    {
      id: "lead-1",
      name: "Bacar Ndiaye",
      email: "bacar@example.sn",
      phone: "+221 77 645 12 34",
      company: "Restaurant L'Espadon (Dakar Plateau)",
      type: "entreprise",
      source: "WhatsApp Incoming",
      status: "Nouveau lead", // Nouveau lead, Contacté, Diagnostic, Proposition, Négociation, Gagné, Perdu
      lossReason: "",
      assignedTo: "Moussa Sarr",
      value: 120000,
      createdAt: "2026-06-18T10:00:00Z",
      notes: "Demande un devis pour collecte de biodéchets quotidienne + mise en place du tri."
    },
    {
      id: "lead-2",
      name: "Awa Diop",
      email: "awa.diop@orange.sn",
      phone: "+221 76 123 45 67",
      company: "",
      type: "menage",
      source: "Site Web Formulaire",
      status: "Contacté",
      lossReason: "",
      assignedTo: "Fatou Diallo",
      value: 15000,
      createdAt: "2026-06-19T08:30:00Z",
      notes: "Quartier Almadies. Intéressée par le Pack Premium (collecte 3x/semaine + bac roulant fourni)."
    },
    {
      id: "lead-3",
      name: "Directeur Technique",
      email: "tech@btpsenegal.com",
      phone: "+221 78 980 90 90",
      company: "Constructions du Rail (BTP)",
      type: "entreprise",
      source: "Appel Direct",
      status: "Diagnostic",
      lossReason: "",
      assignedTo: "Moussa Sarr",
      value: 450000,
      createdAt: "2026-06-15T14:15:00Z",
      notes: "Besoin de location de 2 bennes de chantier de 15m³ pour gravats à Diamniadio."
    },
    {
      id: "lead-4",
      name: "Mariama Sy",
      email: "mariama@gamy.sn",
      phone: "+221 70 876 54 32",
      company: "Supérette Gami Ngor",
      type: "entreprise",
      source: "WhatsApp Incoming",
      status: "Proposition",
      lossReason: "",
      assignedTo: "Fatou Diallo",
      value: 85000,
      createdAt: "2026-06-17T11:20:00Z",
      notes: "Proposition commerciale envoyée pour collecte de cartons et emballages 2x/semaine."
    },
    {
      id: "lead-5",
      name: "Jean-Pierre Mendy",
      email: "jp@mendy-btp.sn",
      phone: "+221 77 345 67 89",
      company: "Mendy Chantiers",
      type: "entreprise",
      source: "Site Web Formulaire",
      status: "Perdu",
      lossReason: "Prix trop élevé comparé aux collecteurs informels",
      assignedTo: "Moussa Sarr",
      value: 300000,
      createdAt: "2026-06-10T09:00:00Z",
      notes: "Chantier de rénovation à Yoff. A refusé le devis de 300 000 FCFA/mois."
    }
  ],
  customers: [
    {
      id: "cust-1",
      name: "Famille Silla",
      email: "silla.f@orange.sn",
      phone: "+221 77 555 44 33",
      address: "Villa 412, Rue Ng-12, Ngor, Dakar",
      gps: { lat: 14.7475, lng: -17.5147 },
      neighborhood: "Ngor",
      type: "menage",
      activePack: "Pack Standard (9 000 FCFA/mois)", // Pack Basic, Standard, Premium
      status: "Actif",
      collectionCalendar: ["Mardi", "Vendredi"],
      joinedAt: "2025-01-10T12:00:00Z"
    },
    {
      id: "cust-2",
      name: "Clinique de l'Amitié",
      email: "contact@cliniqueamitie.sn",
      phone: "+221 33 824 12 12",
      address: "Avenue Blaise Diagne, Médina, Dakar",
      gps: { lat: 14.6854, lng: -17.4475 },
      neighborhood: "Médina",
      type: "entreprise",
      activePack: "Formule Pro Sanitaire (180 000 FCFA/mois)",
      status: "Actif",
      collectionCalendar: ["Lundi", "Mercredi", "Vendredi", "Dimanche"],
      joinedAt: "2024-06-15T09:00:00Z"
    },
    {
      id: "cust-3",
      name: "Boulangerie Jaama",
      email: "boulangeriejaama@gmail.com",
      phone: "+221 77 122 34 56",
      address: "Route de Rufisque, Thiaroye, Dakar",
      gps: { lat: 14.7645, lng: -17.3712 },
      neighborhood: "Rufisque",
      type: "entreprise",
      activePack: "Pack Pro Recyclage (75 000 FCFA/mois)",
      status: "Actif",
      collectionCalendar: ["Lundi", "Jeudi"],
      joinedAt: "2025-03-22T08:00:00Z"
    },
    {
      id: "cust-4",
      name: "Amadou Kane",
      email: "kane.amadou@outlook.sn",
      phone: "+221 76 999 88 11",
      address: "Cité Keur Gorgi, Sacré-Cœur, Dakar",
      gps: { lat: 14.7121, lng: -17.4691 },
      neighborhood: "Keur Gorgi",
      type: "menage",
      activePack: "Pack Premium (15 000 FCFA/mois)",
      status: "Actif",
      collectionCalendar: ["Lundi", "Mercredi", "Samedi"],
      joinedAt: "2025-02-01T15:30:00Z"
    }
  ],
  collections: [
    {
      id: "coll-1",
      customerId: "cust-1",
      customerName: "Famille Silla",
      neighborhood: "Ngor",
      routeId: "route-today-1",
      scheduledDate: "2026-06-20",
      status: "Complété", // En attente, Complété, Échoué
      collectedWeightKg: 18.5,
      collectedAt: "2026-06-20T08:45:00Z",
      driverName: "Pathé Diagne",
      photoBefore: "", 
      photoAfter: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", // simple pixel
      signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    },
    {
      id: "coll-2",
      customerId: "cust-4",
      customerName: "Amadou Kane",
      neighborhood: "Keur Gorgi",
      routeId: "route-today-1",
      scheduledDate: "2026-06-20",
      status: "En attente",
      collectedWeightKg: 0,
      collectedAt: null,
      driverName: "Pathé Diagne",
      photoBefore: "",
      photoAfter: "",
      signature: ""
    },
    {
      id: "coll-3",
      customerId: "cust-2",
      customerName: "Clinique de l'Amitié",
      neighborhood: "Médina",
      routeId: "route-today-2",
      scheduledDate: "2026-06-20",
      status: "Complété",
      collectedWeightKg: 142.0,
      collectedAt: "2026-06-20T09:12:00Z",
      driverName: "Abdou Karim Fall",
      photoBefore: "",
      photoAfter: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      signature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    },
    {
      id: "coll-4",
      customerId: "cust-3",
      customerName: "Boulangerie Jaama",
      neighborhood: "Rufisque",
      routeId: "route-today-2",
      scheduledDate: "2026-06-20",
      status: "En attente",
      collectedWeightKg: 0,
      collectedAt: null,
      driverName: "Abdou Karim Fall",
      photoBefore: "",
      photoAfter: "",
      signature: ""
    }
  ],
  routes: [
    {
      id: "route-today-1",
      name: "Tournée A - Almadies & Ngor",
      driverName: "Pathé Diagne",
      agents: ["Cheikh Gueye", "Lamine Diop"],
      vehicle: "Camion Benne Volvo 18T (DK-4291-AZ)",
      status: "En cours", // Préparé, En cours, Terminé
      gpsPoints: [
        { lat: 14.7475, lng: -17.5147 },
        { lat: 14.7512, lng: -17.5023 },
        { lat: 14.7121, lng: -17.4691 }
      ],
      createdAt: "2026-06-20T06:00:00Z"
    },
    {
      id: "route-today-2",
      name: "Tournée B - Plateau & Médina & Rufisque",
      driverName: "Abdou Karim Fall",
      agents: ["Mamadou Sow", "Ibrahima Diallo"],
      vehicle: "Compacteur MAN 12T (DK-8842-BA)",
      status: "En cours",
      gpsPoints: [
        { lat: 14.6854, lng: -17.4475 },
        { lat: 14.6651, lng: -17.4332 },
        { lat: 14.7645, lng: -17.3712 }
      ],
      createdAt: "2026-06-20T06:30:00Z"
    }
  ],
  products: [
    { id: "prod-1", name: "Sac de tri Biodégradable 50L", price: 350, type: "sac", stock: 1500, description: "Lot de sacs résistants pour déchets de cuisine." },
    { id: "prod-2", name: "Sac Réutilisable Résistant 100L", price: 600, type: "sac", stock: 850, description: "Idéal pour plastiques, cartons et canettes." },
    { id: "prod-3", name: "Sac Renforcé Déchets Verts 250L", price: 1500, type: "sac", stock: 400, description: "Sacs de grande capacité pour résidus de jardinage." },
    { id: "prod-4", name: "Poubelle à Roulettes Standard 120L", price: 25000, type: "bac", stock: 120, description: "Plastique PEHD haute densité, vert ou jaune." },
    { id: "prod-5", name: "Poubelle à Roulettes Grand Format 240L", price: 42000, type: "bac", stock: 75, description: "Parfaite pour commerces et grandes familles." },
    { id: "prod-6", name: "Bac Roulant Renforcé Pro 660L", price: 165000, type: "bac", stock: 18, description: "Fourni avec prise de levage mécanique universelle." }
  ],
  rentals: [
    { id: "rent-1", name: "Location Benne Chantiers BTP 10m³", pricePerWeek: 120000, type: "benne", description: "Pour gravats, bétons et déchets de démolition." },
    { id: "rent-2", name: "Location Benne Chantiers BTP 15m³", pricePerWeek: 175000, type: "benne", description: "Idéale chantiers de moyenne envergure." },
    { id: "rent-3", name: "Location Bac Industriel Fermé 5m³", pricePerWeek: 60000, type: "bac-indus", description: "Sécurisé, idéal pour cartons de supermarchés." }
  ],
  complaints: [
    {
      id: "compl-1",
      customerId: "cust-1",
      customerName: "Famille Silla",
      title: "Retard de collecte de Mardi",
      description: "Le camion n'est pas passé mardi matin, nous avons dû laisser le bac à l'extérieur.",
      status: "Ouvert", // Ouvert, En cours, Résolu
      priority: "Moyenne",
      createdAt: "2026-06-19T16:00:00Z",
      resolutionText: ""
    },
    {
      id: "compl-2",
      customerId: "cust-3",
      customerName: "Boulangerie Jaama",
      title: "Besoin de sacs de rechange",
      description: "Nous n'avons pas reçu notre dotation mensuelle de 50 sacs de tri 100L.",
      status: "Résolu",
      priority: "Haute",
      createdAt: "2026-06-18T10:30:00Z",
      resolutionText: "Sacs livrés le 19 Juin par l'équipage de la tournée de Rufisque."
    }
  ],
  payments: [
    { id: "pay-1", customerName: "Famille Silla", amount: 9000, method: "Wave", code: "WAVE-98273-DK", status: "Réussi", date: "2026-06-10T14:22:00Z" },
    { id: "pay-2", customerName: "Amadou Kane", amount: 15000, method: "Orange Money", code: "OM-7726-AA", status: "Réussi", date: "2026-06-12T09:12:00Z" },
    { id: "pay-3", customerName: "Clinique de l'Amitié", amount: 180000, method: "Virement Bancaire", code: "BOA-DK-21021", status: "Réussi", date: "2026-06-05T11:45:00Z" },
    { id: "pay-4", customerName: "Boulangerie Jaama", amount: 75000, method: "Wave", code: "WAVE-44102-DK", status: "Réussi", date: "2026-06-02T16:30:00Z" }
  ]
};

// Database helper functions
const getDB = () => {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
      return DEFAULT_DB;
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading db file, returning fallback.", error);
    return DEFAULT_DB;
  }
};

const saveDB = (db: typeof DEFAULT_DB) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error("Error saving database file", error);
  }
};

// Ensure database file is initialized on start
getDB();

// ---------------- REST API ENDPOINTS ----------------

// GET /api/dashboard
app.get("/api/dashboard", (req, res) => {
  const db = getDB();
  const totalLeads = db.leads.length;
  
  // Conversion rate = Gagnes / (Gagnes + Perdus + etc)
  const won = db.leads.filter(l => l.status === "Gagné").length;
  const lost = db.leads.filter(l => l.status === "Perdu").length;
  const totalClosed = won + lost;
  const conversionRate = totalClosed > 0 ? Math.round((won / totalClosed) * 100) : 65; // fallback
  
  // Collections of today
  const todayCollections = db.collections.filter(c => c.scheduledDate === "2026-06-20");
  const completedToday = todayCollections.filter(c => c.status === "Complété").length;
  
  // Waste collected
  const totalWasteKg = db.collections
    .filter(c => c.status === "Complété")
    .reduce((sum: number, c: any) => sum + (c.collectedWeightKg || 0), 0);
    
  // Active accounts
  const activeCustomersCount = db.customers.filter(c => c.status === "Actif").length;
  
  // Total revenues
  const totalRevenues = db.payments
    .filter(p => p.status === "Réussi")
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
  
  // Complaints average resolution time mock
  const openComplaintsCount = db.complaints.filter(c => c.status === "Ouvert").length;
  const avgResolutionTime = "14 heures";
  
  // Team productivity
  const crewProductivity = "94%";

  res.json({
    kpis: {
      prospectsCount: totalLeads,
      conversionRate,
      todayTotalCollections: todayCollections.length,
      todayCompletedCollections: completedToday,
      totalWasteCollectedKg: totalWasteKg,
      activeCustomers: activeCustomersCount,
      revenuesFCFA: totalRevenues,
      openComplaints: openComplaintsCount,
      avgResolutionTime,
      productivity: crewProductivity
    },
    leads: db.leads,
    payments: db.payments,
    recentCollections: db.collections
  });
});

// POST /api/leads
app.post("/api/leads", (req, res) => {
  const db = getDB();
  const newLead = {
    id: `lead-${Date.now()}`,
    name: req.body.name || "Nouveau Prospect",
    email: req.body.email || "",
    phone: req.body.phone || "",
    company: req.body.company || "",
    type: req.body.type || "menage",
    source: req.body.source || "Formulaire Web",
    status: req.body.status || "Nouveau lead",
    lossReason: req.body.lossReason || "",
    assignedTo: req.body.assignedTo || "Unassigned",
    value: Number(req.body.value) || 15000,
    createdAt: new Date().toISOString(),
    notes: req.body.notes || ""
  };
  db.leads.push(newLead);
  saveDB(db);
  res.status(201).json(newLead);
});

// PUT /api/leads/:id (to update status, pipeline stage etc)
app.put("/api/leads/:id", (req, res) => {
  const db = getDB();
  const idx = db.leads.findIndex((l: any) => l.id === req.params.id);
  if (idx !== -1) {
    db.leads[idx] = { ...db.leads[idx], ...req.body };
    // If transitioning to "Gagné", we promote them to a Customer automatically!
    if (req.body.status === "Gagné" && !db.customers.find((c: any) => c.phone === db.leads[idx].phone)) {
      const newCust = {
        id: `cust-${Date.now()}`,
        name: db.leads[idx].name,
        email: db.leads[idx].email,
        phone: db.leads[idx].phone,
        address: db.leads[idx].company ? `Adresse de ${db.leads[idx].company}` : "Adresse à renseigner, Dakar",
        gps: { lat: 14.712, lng: -17.469 }, // center dakar
        neighborhood: db.leads[idx].company ? "Dakar Plateau" : "Fann",
        type: db.leads[idx].type,
        activePack: db.leads[idx].value > 50000 ? "Formule Pro Recyclage (75 000 FCFA/mois)" : "Pack Standard (9 000 FCFA/mois)",
        status: "Actif",
        collectionCalendar: ["Lundi", "Jeudi"],
        joinedAt: new Date().toISOString()
      };
      db.customers.push(newCust);
    }
    saveDB(db);
    res.json(db.leads[idx]);
  } else {
    res.status(404).json({ error: "Lead not found" });
  }
});

// GET /api/customers
app.get("/api/customers", (req, res) => {
  const db = getDB();
  res.json({ customers: db.customers });
});

// POST /api/customers
app.post("/api/customers", (req, res) => {
  const db = getDB();
  const newCustomer = {
    id: `cust-${Date.now()}`,
    name: req.body.name || "Nouveau Client",
    email: req.body.email || "",
    phone: req.body.phone || "",
    address: req.body.address || "Dakar, Sénégal",
    gps: req.body.gps || { lat: 14.7121, lng: -17.4691 },
    neighborhood: req.body.neighborhood || "Fann",
    type: req.body.type || "menage",
    activePack: req.body.activePack || "Pack Standard (9 000 FCFA/mois)",
    status: req.body.status || "Actif",
    collectionCalendar: req.body.collectionCalendar || ["Mardi", "Vendredi"],
    joinedAt: new Date().toISOString()
  };
  db.customers.push(newCustomer);
  saveDB(db);
  res.status(201).json(newCustomer);
});

// POST /api/subscriptions (Packs and contracts sign-up)
app.post("/api/subscriptions", (req, res) => {
  const db = getDB();
  const { customerId, packName, price } = req.body;
  const idx = db.customers.findIndex((c: any) => c.id === customerId);
  if (idx !== -1) {
    db.customers[idx].activePack = `${packName} (${price.toLocaleString()} FCFA/mois)`;
    // Generate a payment entry for immediate subscription
    const newPayment = {
      id: `pay-${Date.now()}`,
      customerName: db.customers[idx].name,
      amount: price,
      method: req.body.paymentMethod || "Wave",
      code: `${req.body.paymentMethod === "Wave" ? "WAVE" : "OM"}-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "Réussi",
      date: new Date().toISOString()
    };
    db.payments.push(newPayment);
    saveDB(db);
    res.json({ customer: db.customers[idx], payment: newPayment });
  } else {
    res.status(404).json({ error: "Customer not found" });
  }
});

// GET /api/routes
app.get("/api/routes", (req, res) => {
  const db = getDB();
  res.json({ routes: db.routes });
});

// POST /api/routes
app.post("/api/routes", (req, res) => {
  const db = getDB();
  const newRoute = {
    id: `route-${Date.now()}`,
    name: req.body.name || "Nouvelle Tournée",
    driverName: req.body.driverName || "Non assigné",
    agents: req.body.agents || [],
    vehicle: req.body.vehicle || "",
    status: "Préparé",
    gpsPoints: req.body.gpsPoints || [],
    createdAt: new Date().toISOString()
  };
  db.routes.push(newRoute);
  saveDB(db);
  res.status(201).json(newRoute);
});

// GET /api/collections
app.get("/api/collections", (req, res) => {
  const db = getDB();
  res.json({ collections: db.collections });
});

// POST /api/collections (validate / update collection event)
app.post("/api/collections", (req, res) => {
  const db = getDB();
  const { id, status, collectedWeightKg, photoAfter, signature, photoBefore } = req.body;
  const idx = db.collections.findIndex((c: any) => c.id === id);
  if (idx !== -1) {
    db.collections[idx] = {
      ...db.collections[idx],
      status: status || db.collections[idx].status,
      collectedWeightKg: Number(collectedWeightKg) || db.collections[idx].collectedWeightKg,
      photoBefore: photoBefore || db.collections[idx].photoBefore,
      photoAfter: photoAfter || db.collections[idx].photoAfter,
      signature: signature || db.collections[idx].signature,
      collectedAt: new Date().toISOString()
    };
    saveDB(db);
    res.json(db.collections[idx]);
  } else {
    // Alternatively add a new custom pickup
    const newColl = {
      id: `coll-${Date.now()}`,
      customerId: req.body.customerId || "cust-1",
      customerName: req.body.customerName || "Visiteur",
      neighborhood: req.body.neighborhood || "Dakar",
      routeId: req.body.routeId || "special",
      scheduledDate: req.body.scheduledDate || new Date().toISOString().substring(0, 10),
      status: req.body.status || "Complété",
      collectedWeightKg: Number(req.body.collectedWeightKg) || 12.5,
      collectedAt: new Date().toISOString(),
      driverName: req.body.driverName || "Chauffeur Ad-hoc",
      photoBefore: req.body.photoBefore || "",
      photoAfter: req.body.photoAfter || "",
      signature: req.body.signature || ""
    };
    db.collections.push(newColl);
    saveDB(db);
    res.status(201).json(newColl);
  }
});

// POST /api/complaints
app.post("/api/complaints", (req, res) => {
  const db = getDB();
  const newComplaint = {
    id: `compl-${Date.now()}`,
    customerId: req.body.customerId || "anonymous",
    customerName: req.body.customerName || "Client non identifié",
    title: req.body.title || "Réclamation sans titre",
    description: req.body.description || "",
    status: "Ouvert",
    priority: req.body.priority || "Moyenne",
    createdAt: new Date().toISOString(),
    resolutionText: ""
  };
  db.complaints.push(newComplaint);
  saveDB(db);
  res.status(201).json(newComplaint);
});

// Update complaints (resolve claims)
app.put("/api/complaints/:id", (req, res) => {
  const db = getDB();
  const idx = db.complaints.findIndex((c: any) => c.id === req.params.id);
  if (idx !== -1) {
    db.complaints[idx] = {
      ...db.complaints[idx],
      status: req.body.status || db.complaints[idx].status,
      resolutionText: req.body.resolutionText || db.complaints[idx].resolutionText
    };
    saveDB(db);
    res.json(db.complaints[idx]);
  } else {
    res.status(404).json({ error: "Complaint not found" });
  }
});

// GET /api/reports
app.get("/api/reports", (req, res) => {
  const db = getDB();
  
  // Calculate tonnage by category
  const completedCols = db.collections.filter((c: any) => c.status === "Complété");
  const totalWeight = completedCols.reduce((sum: number, c: any) => sum + c.collectedWeightKg, 0);
  
  // Custom neighborhood distribution of waste
  const neighborhoodStats: Record<string, number> = {};
  completedCols.forEach((c: any) => {
    neighborhoodStats[c.neighborhood] = (neighborhoodStats[c.neighborhood] || 0) + c.collectedWeightKg;
  });

  const neighborhoodData = Object.entries(neighborhoodStats).map(([name, value]) => ({
    name,
    weightKg: value,
    percentage: totalWeight > 0 ? Math.round((value / totalWeight) * 100) : 100
  }));

  // ESG Impact formulas
  // 1 kg of organic waste properly treated avoids approx 0.8 kg equivalent CO2 from landfills
  const co2AvoidedTonnes = Number(((totalWeight * 0.8) / 1000).toFixed(3));
  // Energy generation estimation (biogas / mass burn) : 1 tonne = 300 kWh
  const dynamicEnergyKwh = Math.round((totalWeight / 1000) * 300);
  // Humus / compost output estimate: 30% of waste is organic compostable
  const compostProducedKg = Math.round(totalWeight * 0.3);

  res.json({
    totalWeightKg: totalWeight,
    co2AvoidedTonnes,
    energyKwh: dynamicEnergyKwh,
    compostKg: compostProducedKg,
    neighborhoods: neighborhoodData,
    historicalStats: [
      { month: "Janvier", poids: Math.round(totalWeight * 0.7) },
      { month: "Février", poids: Math.round(totalWeight * 0.8) },
      { month: "Mars", poids: Math.round(totalWeight * 0.85) },
      { month: "Avril", poids: Math.round(totalWeight * 0.9) },
      { month: "Mai", poids: Math.round(totalWeight * 0.95) },
      { month: "Juin (En cours)", poids: totalWeight }
    ]
  });
});

// GET products and rentals lists
app.get("/api/catalog", (req, res) => {
  const db = getDB();
  res.json({ products: db.products, rentals: db.rentals });
});


// ---------------- INTELLIGENCE ARTIFICIELLE ----------------

// POST /api/ai/chat
// Calls standard Gemini Gemini 3.5 Flash server-side
app.post("/api/ai/chat", async (req, res) => {
  const { messages, context } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY is not configured or left as placeholder.");
    return res.json({
      role: "model",
      text: "👋 Bonjour ! Je suis l'Assistant Intelligent de **Eco-Tri Waste Management OS** s'appuyant sur l'IA.\n\n⚠️ *Note: La clé API Gemini n'est pas encore configurée dans vos variables d'environnement. Pour débloquer la puissance totale de l'IA (analyse prédictive, traduction Wolof, génération automatique de devis), veuillez renseigner votre clé API dans les Paramètres de Secrets.* \n\n**En attendant, je peux simuler nos capacités intelligentes :**\n- Nous offrons les packs Ménages: Basic (6 000 FCFA), Standard (9 000 FCFA), Premium (15 000 FCFA/mois).\n- Nous louons des bennes BTP aux chantiers (120 000 FCFA/semaine pour 10m³).\n- Je peux vous aider à formuler une réclamation ou estimer votre volume de déchets !"
    });
  }

  try {
    // Lazy initializing the correct GoogleGenAI SDK as written in guidelines
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // We build the custom context system instructions
    const systemInstruction = `
You are the Eco-Tri AI Assistant, an integrated waste management operating system assistant based in Senegal.
You communicate professionally, warmly, and helpfully in French and Wolof (Sénégal).
Your objective is to help operational staff (Commerciaux, Support Client, Managers, drivers) and prospective clients.

Capabilities:
- Automatically respond to prospects and draft commercial waste quotes in FCFA.
- Recommend the best subscription pack based on household size or company description.
- Summarize conversations/exchanges with the client.
- Forecast garbage volume & propose tour schedule.
- Detect at-risk clients who might cancel.

Information about Eco-Tri product offerings in Senegal:
- Ménage standard packs: 
  * Pack Cul-de-sac / Basic : 6 000 FCFA/mois (1 collecte/semaine, sacs roses de 50L fournis).
  * Pack Standard : 9 000 FCFA/mois (2 collectes/semaine, bac 120L fourni + 30 sacs biodégradables mensuels).
  * Pack Premium : 15 000 FCFA/mois (3 collectes/semaine, bac roulant 240L + 50 sacs tri + désodorisant de bac mensuel).
- Entreprises Pro Solutions (Diagnostic sur rdv, contrats sur-mesures, bordereaux de traçabilité verte, rapports ESG).
- Bennes BTP Rentals: 10m³ (120 000 FCFA/semaine) et 15m³ (175 000 FCFA/semaine).
- Services: diagnostic de déchets, formation des équipes de ménage, ateliers de compostage.

Context of current operator view:
${JSON.stringify(context || {})}

Please respond using clear formatting, bullet points where necessary, and cite prices always in FCFA. Include some encouraging Senegalese local touches (like 'Jërëjëf', 'Na nga def', 'Eco-Tri moy liggeey bi !') when friendly.
`;

    // Map conversation array to genAI SDK compatible query format
    // In @google/genai, ai.models.generateContent accepts contents string or parts payload.
    // Let's pack the chat history into a transcript structure so the model understands the conversational context
    let formattedPrompt = "Conversation History:\n";
    messages.forEach((msg: any) => {
      formattedPrompt += `${msg.role === 'user' ? 'Client/Opérateur' : 'Eco-Tri AI'}: ${msg.content || msg.text}\n`;
    });
    formattedPrompt += "\nRespond to the latest message as the Eco-Tri AI Assistant:";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedPrompt,
      config: {
        systemInstruction,
        temperature: 0.7
      }
    });

    const textOutput = response.text || "Désolé, je n'ai pas pu générer de réponse.";
    res.json({
      role: "model",
      text: textOutput
    });

  } catch (err: any) {
    console.error("Gemini model execution error:", err);
    res.status(500).json({
      error: "Error prompting Gemini: " + err.message,
      text: "Désolé, une erreur technique est survenue lors de la communication avec l'IA Eco-Tri. Veuillez réessayer."
    });
  }
});


// ---------------- CLIENT ROUTE FALLBACKS & VITE DEV SERVER ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite dev server middleware in developments
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Serve production build files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Eco-Tri Waste OS is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
