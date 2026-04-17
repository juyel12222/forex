import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Loader2, Sparkles, Save, Check, RefreshCcw } from 'lucide-react';
import Markdown from 'react-markdown';
import { identifyPlant, PlantInfo } from '../services/gemini';
import { cn } from '../lib/utils';

export function PlantIdentifier({ onBack }: { onBack: () => void }) {
  const [image, setImage] = useState<string | null>(null);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlantInfo | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
        setIsSaved(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleIdentify = async () => {
    if (!image) return;
    setIsIdentifying(true);
    setError(null);
    try {
      const base64Data = image.split(',')[1];
      const mimeType = image.split(',')[0].split(':')[1].split(';')[0];
      const data = await identifyPlant(base64Data, mimeType);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to identify plant. Please try a clearer photo.");
    } finally {
      setIsIdentifying(false);
    }
  };

  const saveToLibrary = () => {
    if (!result || !image) return;
    const library = JSON.parse(localStorage.getItem('my_plants') || '[]');
    const newPlant = { ...result, image, id: Date.now() };
    localStorage.setItem('my_plants', JSON.stringify([newPlant, ...library]));
    setIsSaved(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="pb-24"
    >
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-brand-olive">Plant <span className="italic underline decoration-1 underline-offset-4">Scan</span></h2>
        <p className="text-brand-olive/60 mt-2">Take a photo of a plant to identify it and learn how to care for it.</p>
      </div>

      <div className="space-y-6">
        <div 
          className={cn(
            "relative aspect-[4/3] rounded-3xl border-2 border-dashed border-brand-olive/20 bg-brand-paper botanical-shadow overflow-hidden flex items-center justify-center transition-all",
            image ? "border-none" : "hover:border-brand-olive/40 cursor-pointer"
          )}
          onClick={() => !image && fileInputRef.current?.click()}
        >
          {image ? (
            <>
              <img src={image} className="w-full h-full object-cover" alt="To identify" />
              <button 
                onClick={(e) => { e.stopPropagation(); setImage(null); setResult(null); }}
                className="absolute top-4 right-4 p-2 bg-brand-paper/80 backdrop-blur rounded-full text-brand-olive hover:bg-brand-olive hover:text-brand-cream transition-colors"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="text-center p-8">
              <Camera className="w-12 h-12 text-brand-olive/20 mx-auto mb-4" />
              <p className="text-brand-olive/40 font-medium">Click to upload or take a photo</p>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {image && !result && (
          <button
            onClick={handleIdentify}
            disabled={isIdentifying}
            className="w-full bg-brand-olive text-brand-cream py-4 rounded-xl flex items-center justify-center gap-2 font-bold tracking-widest uppercase text-sm botanical-shadow disabled:opacity-70 active:scale-95 transition-all"
          >
            {isIdentifying ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Identify Plant
              </>
            )}
          </button>
        )}

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
            {error}
          </div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-brand-paper rounded-3xl p-8 botanical-shadow space-y-6"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-3xl font-serif text-brand-olive leading-tight">{result.name}</h3>
                  <p className="text-sm italic text-brand-olive/60 mt-1">{result.scientificName}</p>
                </div>
                <button
                  onClick={saveToLibrary}
                  disabled={isSaved}
                  className={cn(
                    "p-3 rounded-full transition-colors",
                    isSaved 
                      ? "bg-green-100 text-green-700" 
                      : "bg-brand-olive/10 text-brand-olive hover:bg-brand-olive hover:text-brand-cream"
                  )}
                >
                  {isSaved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                </button>
              </div>

              <div className="h-px bg-brand-olive/10" />

              <div>
                <h4 className="text-xs uppercase tracking-widest font-bold text-brand-olive/40 mb-3">Quick Summary</h4>
                <p className="text-brand-olive/80 leading-relaxed font-sans">{result.summary}</p>
              </div>

              <div>
                <h4 className="text-xs uppercase tracking-widest font-bold text-brand-olive/40 mb-3">Care Instructions</h4>
                <div className="markdown-body">
                  <Markdown>{result.careInstructions}</Markdown>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
