import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Heart, Search, X, ChevronRight, BookOpen } from 'lucide-react';
import Markdown from 'react-markdown';
import { PlantInfo } from '../services/gemini';
import { cn } from '../lib/utils';

type SavedPlant = PlantInfo & { image: string, id: number };

export function MyPlants({ onBack }: { onBack: () => void }) {
  const [plants, setPlants] = useState<SavedPlant[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<SavedPlant | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('my_plants') || '[]');
    setPlants(saved);
  }, []);

  const deletePlant = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = plants.filter(p => p.id !== id);
    setPlants(updated);
    localStorage.setItem('my_plants', JSON.stringify(updated));
  };

  const filteredPlants = plants.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.scientificName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="pb-24"
    >
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-brand-olive">My <span className="italic underline decoration-1 underline-offset-4">Library</span></h2>
        <p className="text-brand-olive/60 mt-1">Your personal collection of green friends.</p>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-olive/30" />
        <input 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your garden..."
          className="w-full bg-brand-paper botanical-shadow rounded-full py-4 pl-12 pr-6 focus:outline-none text-brand-olive transition-all"
        />
      </div>

      {filteredPlants.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-8 border-2 border-dashed border-brand-olive/10 rounded-3xl">
          <BookOpen className="w-12 h-12 text-brand-olive/10 mb-4" />
          <h3 className="font-serif text-xl text-brand-olive/40 font-medium">Your garden is empty</h3>
          <p className="text-sm text-brand-olive/30 mt-2">Identify plants using the scanner to add them to your collection.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredPlants.map((plant) => (
            <motion.div
              layoutId={`card-${plant.id}`}
              key={plant.id}
              onClick={() => setSelectedPlant(plant)}
              className="bg-brand-paper p-4 rounded-3xl botanical-shadow flex items-center gap-4 cursor-pointer hover:scale-[1.02] transition-transform active:scale-[0.98]"
            >
              <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0">
                <img src={plant.image} className="w-full h-full object-cover" alt={plant.name} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-xl text-brand-olive truncate leading-none">{plant.name}</h3>
                <p className="text-xs italic text-brand-olive/50 mt-1 truncate">{plant.scientificName}</p>
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-red-400 fill-current" />
                    <span className="text-[10px] uppercase font-bold text-brand-olive/30 tracking-widest">Favorited</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={(e) => deletePlant(plant.id, e)}
                className="p-3 text-brand-olive/20 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedPlant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedPlant(null)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-brand-cream rounded-t-[40px] max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <div className="sticky top-0 right-0 p-6 flex justify-end z-20">
                <button 
                  onClick={() => setSelectedPlant(null)}
                  className="p-3 rounded-full bg-brand-paper botanical-shadow text-brand-olive"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="px-8 pb-12">
                <div className="w-full aspect-square rounded-[40px] overflow-hidden botanical-shadow mb-8 -mt-16">
                  <img src={selectedPlant.image} className="w-full h-full object-cover" alt={selectedPlant.name} />
                </div>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="text-4xl font-serif text-brand-olive leading-tight">{selectedPlant.name}</h3>
                    <p className="text-lg italic text-brand-olive/60 mt-2">{selectedPlant.scientificName}</p>
                  </div>

                  <div className="h-px bg-brand-olive/10" />

                  <div>
                    <h4 className="text-xs uppercase tracking-widest font-bold text-brand-olive/40 mb-3">Summary</h4>
                    <p className="text-brand-olive/80 leading-relaxed font-sans">{selectedPlant.summary}</p>
                  </div>

                  <div>
                    <h4 className="text-xs uppercase tracking-widest font-bold text-brand-olive/40 mb-3">Expert Care Guide</h4>
                    <div className="markdown-body">
                      <Markdown>{selectedPlant.careInstructions}</Markdown>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
