export interface CRMLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  type: 'menage' | 'entreprise';
  source: string;
  status: 'Nouveau lead' | 'Contacté' | 'Diagnostic' | 'Proposition' | 'Négociation' | 'Gagné' | 'Perdu';
  lossReason: string;
  assignedTo: string;
  value: number;
  createdAt: string;
  notes: string;
}

export interface GPSCoord {
  lat: number;
  lng: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gps: GPSCoord;
  neighborhood: string;
  type: 'menage' | 'entreprise';
  activePack: string;
  status: 'Actif' | 'Inactif' | 'Suspendu';
  collectionCalendar: string[];
  joinedAt: string;
}

export interface CollectionEvent {
  id: string;
  customerId: string;
  customerName: string;
  neighborhood: string;
  routeId: string;
  scheduledDate: string;
  status: 'En attente' | 'Complété' | 'Échoué';
  collectedWeightKg: number;
  collectedAt: string | null;
  driverName: string;
  photoBefore?: string;
  photoAfter?: string;
  signature?: string;
}

export interface TruckRoute {
  id: string;
  name: string;
  driverName: string;
  agents: string[];
  vehicle: string;
  status: 'Préparé' | 'En cours' | 'Terminé';
  gpsPoints: GPSCoord[];
  createdAt: string;
}

export interface ProductCatalogItem {
  id: string;
  name: string;
  price: number;
  type: 'sac' | 'bac' | 'accessoire';
  stock: number;
  description: string;
}

export interface RentalCatalogItem {
  id: string;
  name: string;
  pricePerWeek: number;
  type: 'benne' | 'bac-indus';
  description: string;
}

export interface Complaint {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  description: string;
  status: 'Ouvert' | 'En cours' | 'Résolu';
  priority: 'Basse' | 'Moyenne' | 'Haute';
  createdAt: string;
  resolutionText: string;
}

export interface PaymentLog {
  id: string;
  customerName: string;
  amount: number;
  method: string;
  code: string;
  status: 'Réussi' | 'Échoué' | 'En cours';
  date: string;
}

export interface DashboardKPIs {
  prospectsCount: number;
  conversionRate: number;
  todayTotalCollections: number;
  todayCompletedCollections: number;
  totalWasteCollectedKg: number;
  activeCustomers: number;
  revenuesFCFA: number;
  openComplaints: number;
  avgResolutionTime: string;
  productivity: string;
}
