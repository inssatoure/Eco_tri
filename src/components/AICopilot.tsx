import React, { useState, useEffect, useRef } from "react";
import { Bot, Send, Sparkles, X, ChevronRight, MessageSquareCode, Languages, Settings } from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
}

interface AICopilotProps {
  currentContext?: any;
  onSuggestionClick?: (type: string, value: any) => void;
  isOpen: boolean;
  onClose: () => void;
}

const PRESETS = [
  { label: "💡 Recommander pack", text: "Recommande un pack pour une famille de 6 personnes vivant à Yoff" },
  { label: "📝 Rédiger un devis", text: "Génère un devis pour un restaurant à Almadies produisant 25kg de déchets par jour" },
  { label: "📊 Prévoir les volumes", text: "Fais une estimation de volume de compost généré si on collecte 500kg de biodéchets" },
  { label: "🌍 Traduction Wolof", text: "Traduis en wolof le rappel : 'La collecte aura lieu demain matin entre 8h et 12h. Sortez vos bacs.'" }
];

export default function AICopilot({ currentContext, onSuggestionClick, isOpen, onClose }: AICopilotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "👋 **Salaam Alaykum !** Je suis l'Assistant Intéglé de **Eco-Tri Waste OS**.\n\nJe suis entraîné pour :\n- Guider les nouveaux prospects en **Français & Wolof**.\n- Calculer les devis de collecte professionnelle et de location de bennes BTP.\n- Conseiller l'équipe opérationnelle sur l'optimisation des tournées de Dakar.\n\nPosez-moi votre question !"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [wolofMode, setWolofMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    if (!customText) {
      setInput("");
    }

    const updatedMessages = [...messages, { role: "user" as const, text: textToSend }];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, content: m.text })),
          context: {
            ...currentContext,
            wolofEnforced: wolofMode,
            localTime: new Date().toISOString()
          }
        })
      });

      const data = await response.json();
      if (data.text) {
        setMessages(prev => [...prev, { role: "model", text: data.text }]);
      } else {
        setMessages(prev => [...prev, { role: "model", text: "Désolé, je rencontre des difficultés pour répondre présentement." }]);
      }
    } catch (error) {
      console.error("AI Assistant network error:", error);
      setMessages(prev => [...prev, { role: "model", text: "Une erreur réseau est survenue. L'IA Eco-Tri n'a pas pu être jointe." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div id="degle-ai-copilot-container" className="fixed bottom-20 right-6 w-96 max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-8rem)] bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5 duration-300">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 py-4 px-4 text-white flex items-center justify-between shadow">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-emerald-500/30 flex items-center justify-center animate-pulse">
            <Bot className="w-5 h-5 text-emerald-300" id="ai-icon-copilot" />
          </div>
          <div>
            <h4 className="font-semibold text-sm tracking-wide">Assistant IA Eco-Tri</h4>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-100">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
              Gemini 3.5 Copilot
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setWolofMode(!wolofMode)} 
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${wolofMode ? 'bg-amber-500 text-slate-950' : 'bg-slate-800/40 text-emerald-200'}`}
            title="Activer la priorité traducteur Wolof"
          >
            {wolofMode ? "Wolof Actif" : "Wolof désactivé"}
          </button>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded transition text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950 text-slate-100 scrollbar-thin scrollbar-thumb-slate-800 scroll-smooth" ref={scrollRef}>
        
        {/* Dynamic Context Widget */}
        {currentContext && (
          <div className="p-2 mb-2 bg-slate-900/60 border border-slate-800/80 rounded-lg text-xs text-slate-400 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Contexte sync : <strong className="text-emerald-300">{currentContext.view || "Général"}</strong></span>
            </div>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">Intelligent</span>
          </div>
        )}

        {/* Message Mapping */}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-tr-none' 
                : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
            }`}>
              {/* Simple parser for bold texts and linebreaks */}
              {msg.text.split("\n").map((line, lIdx) => {
                let cleanLine = line;
                // Basic markdown parser replacement for bold **
                const parts = [];
                let boldMode = false;
                let currentSegment = "";
                
                for (let k = 0; k < cleanLine.length; k++) {
                  if (cleanLine[k] === '*' && cleanLine[k+1] === '*') {
                    parts.push(<span key={k} className={boldMode ? "font-bold text-amber-300" : ""}>{currentSegment}</span>);
                    boldMode = !boldMode;
                    currentSegment = "";
                    k++; // skip next star
                  } else {
                    currentSegment += cleanLine[k];
                  }
                }
                parts.push(<span key="end" className={boldMode ? "font-bold text-amber-300" : ""}>{currentSegment}</span>);

                return (
                  <p key={lIdx} className={lIdx > 0 ? "mt-1.5" : ""}>
                    {parts}
                  </p>
                );
              })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-900 border border-slate-800 text-slate-200 rounded-2xl rounded-tl-none px-4 py-3 text-sm flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-150"></span>
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-200"></span>
              </div>
              <span className="text-xs text-slate-400 font-medium">Eco-Tri IA analyse les données sénégalaises...</span>
            </div>
          </div>
        )}
      </div>

      {/* Preset suggestions */}
      {messages.length === 1 && (
        <div className="px-4 py-2 bg-slate-950 border-t border-slate-900 grid grid-cols-2 gap-1.5">
          {PRESETS.map((preset, i) => (
            <button
              key={i}
              onClick={() => handleSend(preset.text)}
              className="text-left py-1.5 px-2 bg-slate-900 hover:bg-slate-800 border border-slate-800/80 rounded-lg text-[11px] text-slate-300 font-medium line-clamp-1 transition duration-150 hover:text-white"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Input box */}
      <div className="p-3 bg-slate-900 border-t border-slate-800/80 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={wolofMode ? "Waxal ak IA bi (Parlez en Wolof)..." : "Posez une question, rédigez un devis..."}
          className="flex-1 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition shadow flex items-center justify-center cursor-pointer"
          disabled={loading}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
