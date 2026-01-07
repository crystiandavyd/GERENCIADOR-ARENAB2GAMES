
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { BrainCircuit, Sparkles, Send, Loader2, Info } from 'lucide-react';
import { Client, Session, Product } from '../types';

interface InsightsAIProps {
  clients: Client[];
  sessions: Session[];
  products: Product[];
}

const InsightsAI: React.FC<InsightsAIProps> = ({ clients, sessions, products }) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);

  const generateInsights = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Aja como um consultor de negócios para uma Lan House/Gaming Hub. 
        Analise os seguintes dados e forneça 3 sugestões estratégicas para aumentar o lucro ou fidelizar clientes.
        
        DADOS:
        - Clientes Ativos: ${clients.length}
        - Total de Sessões: ${sessions.length}
        - Produtos no Inventário: ${products.length}
        - Produtos com estoque baixo: ${products.filter(p => p.stock < 10).length}
        
        Responda em Português do Brasil com um tom profissional e gamer.
        Use Markdown para formatar.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setInsight(response.text || "Não foi possível gerar insights no momento.");
    } catch (error) {
      console.error("AI Insight Error:", error);
      setInsight("Erro ao processar inteligência artificial. Verifique sua conexão ou tente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 rounded-3xl p-8 text-center relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/10 blur-[80px] rounded-full" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-purple-500/10 blur-[80px] rounded-full" />
        
        <div className="relative z-10 space-y-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-600/40">
            <BrainCircuit className="text-white w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Consultoria Estratégica AI</h2>
            <p className="text-slate-400 max-w-lg mx-auto">
              Utilizamos inteligência artificial para analisar seus dados de faturamento, estoque e comportamento dos clientes para fornecer sugestões reais de crescimento.
            </p>
          </div>
          
          <button 
            onClick={generateInsights}
            disabled={loading}
            className={`
              inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all shadow-xl
              ${loading 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-105 active:scale-95 shadow-indigo-900/40'}
            `}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            Gerar Sugestões Estratégicas
          </button>
        </div>
      </div>

      {insight && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3 mb-6 text-indigo-400">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold">Insights Nexus AI</h3>
          </div>
          
          <div className="prose prose-invert max-w-none text-slate-300 space-y-4">
            {insight.split('\n').map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-500">
            <Info className="w-4 h-4" />
            <span>Essas sugestões são baseadas nos dados atuais e tendências do mercado de e-sports.</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsightsAI;
