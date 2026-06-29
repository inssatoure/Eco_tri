import React, { useState } from "react";
import { Package, Truck, Compass, Shield, ShoppingBag, Plus, Sparkles, Check, DollarSign } from "lucide-react";
import { ProductCatalogItem, RentalCatalogItem } from "../types";

interface CatalogManagerProps {
  products: ProductCatalogItem[];
  rentals: RentalCatalogItem[];
  onOrderProduct: (order: { itemName: string; itemPrice: number; quantity: number; method: string }) => void;
}

export default function CatalogManager({ products, rentals, onOrderProduct }: CatalogManagerProps) {
  const [selectedProduct, setSelectedProduct] = useState<ProductCatalogItem | null>(null);
  const [selectedRental, setSelectedRental] = useState<RentalCatalogItem | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [paymentProvider, setPaymentProvider] = useState("Wave");
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  const handleOrderSubmit = (item: { name: string; price: number }) => {
    onOrderProduct({
      itemName: item.name,
      itemPrice: item.price,
      quantity: purchaseQuantity,
      method: paymentProvider
    });
    setPurchaseSuccess(true);
    setTimeout(() => {
      setPurchaseSuccess(false);
      setSelectedProduct(null);
      setSelectedRental(null);
      setPurchaseQuantity(1);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h2 className="text-xl font-bold text-gray-800">Catalogue de Produits & Locations Eco-Tri</h2>
        <p className="text-xs text-gray-500 font-medium">Distribution de sacs biodégradables, poubelles PEHD réglementaires et bennes pour chantiers BTP</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Purchase Items list (Bags and pulbelles standard) */}
        <div className="lg:col-span-2 space-y-6">
          
          <div>
            <h4 className="font-bold text-gray-800 text-sm mb-3">🛍️ Équipements en Vente</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map(prod => (
                <div 
                  key={prod.id} 
                  className="bg-white p-4 rounded-xl border border-gray-150 shadow-sm flex flex-col justify-between hover:border-emerald-200 transition"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                        {prod.type === "sac" ? "🎒 Sac de Tri" : "🪣 Bac Roulant"}
                      </span>
                      <span className="text-emerald-700 font-bold text-sm">{prod.price.toLocaleString()} FCFA</span>
                    </div>
                    <h5 className="font-bold text-gray-800 text-xs mt-3">{prod.name}</h5>
                    <p className="text-[11px] text-gray-400 mt-1">{prod.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px]">
                    <span className="text-gray-400 font-semibold">Stock: {prod.stock} unités</span>
                    <button
                      onClick={() => setSelectedProduct(prod)}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition"
                    >
                      Acheter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rental items list (Bennes de chantiers) */}
          <div>
            <h4 className="font-bold text-gray-800 text-sm mb-3">🏗️ Solutions de Location (Chantiers & BTP)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {rentals.map(rent => (
                <div 
                  key={rent.id}
                  className="bg-slate-50 p-4 rounded-xl border border-gray-150 shadow-xs flex flex-col justify-between hover:border-emerald-200 transition"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded uppercase font-mono">
                        {rent.type === "benne" ? "Benne BTP" : "Bac Indus"}
                      </span>
                      <span className="text-emerald-700 font-extrabold text-sm">{rent.pricePerWeek.toLocaleString()} FCFA / sem</span>
                    </div>
                    <h5 className="font-bold text-gray-800 text-xs mt-3">{rent.name}</h5>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{rent.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-150 text-right">
                    <button
                      onClick={() => setSelectedRental(rent)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition"
                    >
                      Demander Location
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Live Purchase validation checkout panel */}
        <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm h-fit">
          <h4 className="font-bold text-gray-800 text-sm pb-2 border-b border-gray-100">Caisse & Commande Directe</h4>
          
          {(selectedProduct || selectedRental) ? (
            <div className="space-y-4 pt-3 text-xs">
              
              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-[10px] uppercase font-bold text-gray-400">Article sélectionné :</span>
                <h5 className="font-bold text-gray-800 text-xs mt-1">
                  {selectedProduct ? selectedProduct.name : selectedRental?.name}
                </h5>
                <strong className="text-emerald-700 block mt-1">
                  Prix : {selectedProduct ? `${selectedProduct.price.toLocaleString()} FCFA` : `${selectedRental?.pricePerWeek.toLocaleString()} FCFA / semaine`}
                </strong>
              </div>

              {selectedProduct && (
                <div className="space-y-1.5">
                  <label className="block text-gray-500 font-bold">Quantité souhaitée :</label>
                  <input 
                    type="number"
                    min={1}
                    value={purchaseQuantity}
                    onChange={e => setPurchaseQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full p-2.5 border border-gray-250 rounded-xl"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-gray-500 font-bold">Fournisseur Mobile Money *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPaymentProvider("Wave")}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${paymentProvider === "Wave" ? "bg-cyan-50 border-cyan-500 text-cyan-800" : "bg-white text-gray-600 hover:bg-gray-50"}`}
                  >
                    Wave Senegal
                  </button>
                  <button
                    onClick={() => setPaymentProvider("Orange Money")}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${paymentProvider === "Orange Money" ? "bg-orange-50 border-orange-500 text-orange-850" : "bg-white text-gray-600 hover:bg-gray-50"}`}
                  >
                    Orange Money (OM)
                  </button>
                </div>
              </div>

              <div className="p-3 border-t border-gray-100 space-y-1 text-slate-800">
                <div className="flex justify-between font-medium">
                  <span>Sous-total:</span>
                  <span>{((selectedProduct ? selectedProduct.price * purchaseQuantity : (selectedRental?.pricePerWeek || 0))).toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Frais de livraison:</span>
                  <span className="text-emerald-700 font-bold">Gratuit (Inclus)</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm pt-2 border-t border-gray-100">
                  <span>Total final :</span>
                  <span className="text-emerald-800">{((selectedProduct ? selectedProduct.price * purchaseQuantity : (selectedRental?.pricePerWeek || 0))).toLocaleString()} FCFA</span>
                </div>
              </div>

              {purchaseSuccess ? (
                <div className="p-3.5 bg-green-50 rounded-xl border border-green-200 text-green-900 font-bold text-center flex items-center justify-center gap-1.5 transition">
                  <Check className="w-5 h-5 text-green-600" /> Commande validée via {paymentProvider} !
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOrderSubmit({ 
                    name: selectedProduct ? selectedProduct.name : (selectedRental?.name || ""), 
                    price: selectedProduct ? selectedProduct.price * purchaseQuantity : (selectedRental?.pricePerWeek || 0) 
                  })}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition shadow-md"
                >
                  Payer {((selectedProduct ? selectedProduct.price * purchaseQuantity : (selectedRental?.pricePerWeek || 0))).toLocaleString()} FCFA
                </button>
              )}

            </div>
          ) : (
            <div className="py-20 text-center text-gray-400 text-xs flex flex-col items-center justify-center gap-3">
              <ShoppingBag className="w-8 h-8 text-gray-300" />
              <p>Sélectionnez un équipement ou une solution de location de bennes pour initier le checkout.</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
