import React, { useState } from 'react';
import { SimplificationResult, UserProfile } from '../types';
import { 
  Apple, 
  Ban, 
  Activity, 
  BookOpen, 
  Compass, 
  Heart,
  ChevronDown,
  Sparkles,
  Award,
  AlertTriangle
} from 'lucide-react';

interface DietLifestyleGeneratorProps {
  result: SimplificationResult;
  profile: UserProfile;
}

export function DietLifestyleGenerator({ result, profile }: DietLifestyleGeneratorProps) {
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  // 1. Resolve fallback lists in case result is an older historical report without dietPlan
  const organ = result.diseaseDetail?.affectedOrgan || 'general';
  const diseaseName = result.diseaseDetail?.name || 'this condition';

  const defaultDietPlan = {
    heart: {
      foodsToIncrease: [
        'Soluble high-fiber grains (like oatmeal, barley, and whole oats) to bind cholesterol',
        'Leafy greens (spinach, kale, collards) rich in dietary nitrates',
        'Healthy berry fruits (blueberries, strawberries, raspberries) packed with antioxidants',
        'Foods high in potassium and magnesium (avocados, bananas, spinach) if not restricted',
        'Cold-pressed olive oils, walnuts, and flaxseeds for monounsaturated fats'
      ],
      foodsToAvoid: [
        'High-sodium packaged foods, canned soups, and instant seasonings',
        'Refined sugars, corn syrups, or sweetened juices that trigger vascular pressure',
        'Deep-fried items containing trans-fats and artery-clogging lipids',
        'Excessive caffeine, energy boosters, and carbonated sodas'
      ],
      lifestyleSuggestions: [
        'Engage in gentle, brisk walking (15 - 30 minutes daily at a comfortable pace)',
        'Incorporate slow deep breathing exercises (5 seconds in, 5 seconds out) to calm vascular tension',
        'Practice structured sleep posture (elevating the head slightly if breathing gets tight)',
        'Track daily resting pulse rate and blood pressure indicators'
      ]
    },
    kidney: {
      foodsToIncrease: [
        'Low-potassium fruits like fresh apples, berries, and red grapes',
        'Cruciferous vegetables (cauliflower, cabbage) that support cleansing processes',
        'Strictly portioned high-quality proteins such as egg whites or skinless poultry',
        'Adequate pure hydration as advised by your clinical team'
      ],
      foodsToAvoid: [
        'Heavy sodium products, processed pickles, cured sausages, and ready-to-eat meals',
        'High-phosphorus foods (colas, dark sodas, packaged cheeses, beer)',
        'High-potassium heavy fruits/veggies in large volumes (bananas, potatoes, tomatoes) if advised'
      ],
      lifestyleSuggestions: [
        'Keep a structured fluid journal measuring your intake level daily',
        'Measure your systemic blood pressure in the morning and evening',
        'Avoid heavy muscle strain but maintain lightweight walks to encourage healthy circulation'
      ]
    },
    liver: {
      foodsToIncrease: [
        'High-antioxidant green vegetables, fresh garlic, and raw grapefruits',
        'Cruciferous vegetables (broccoli, Brussels sprouts) to boost natural detoxification enzymes',
        'Healthy nuts such as walnuts and almonds for liver-friendly monounsaturated oils',
        'Green tea or warm citrus waters to support liver wellness'
      ],
      foodsToAvoid: [
        'High-fructose corn syrups, processed candies, and refined carbohydrate meals',
        'Deep saturated animal fats, heavy cream sauces, and cured red meats',
        'All forms of alcohol or untested herbal supplements that cause molecular liver stress'
      ],
      lifestyleSuggestions: [
        'Promote moderate cardiovascular movement (like slow swimming or cycling) to prevent liver fat buildup',
        'Ensure 8 hours of deep restorative sleep to help the liver run its critical nightly rebuild cycle',
        'Limit physical exposure to harsh household chemical sprays'
      ]
    },
    lung: {
      foodsToIncrease: [
        'Foods rich in magnesium (spinach, pumpkin seeds, dark leafy greens) to relax airway muscles',
        'High-antioxidant fruits (red berries, tomatoes, oranges) with rich Vitamin C levels',
        'Warm herbal teas containing sliced ginger or honey to ease bronchial pathways',
        'Complex fibers to support a balanced gut-lung axis'
      ],
      foodsToAvoid: [
        'Salty cured foods, processed chips, and heavily salted appetizers that trigger immediate fluid retention',
        'Dairy products in high quantities if you experience excess mucus thick-scaling',
        'Highly gas-producing items like cabbage or high carbonation, which press upward against the diaphragm'
      ],
      lifestyleSuggestions: [
        'Practice pursed-lip breathing cycles twice daily to maximize lung capacity and purge residual air',
        'Keep home air humidified and free from particulate aerosols or synthetic room refreshers',
        'Perform slow torso extensions and chest-opening stretches in the morning to relax muscle frames'
      ]
    },
    brain: {
      foodsToIncrease: [
        'Omega-3 rich foods like walnut kernels, chia seeds, and daily flaxseeds',
        'Polyphenol-packed blueberries, blackberries, and dark cocoa',
        'Avocados and green vegetables containing Vitamin E to support brain cell membranes',
        'Turmeric-infused broths paired with black pepper for strong neural support'
      ],
      foodsToAvoid: [
        'Saturated trans-fats, processed margarine spreads, and hydrogenated oils',
        'High-glycemic sweets and bakery desserts that spike and crash blood sugar levels',
        'Excessive synthetic sweeteners and chemical preservatives'
      ],
      lifestyleSuggestions: [
        'Engage in brain-stimulating puzzles, memory card games, or language reviews for 15 minutes',
        'Sustain a set, dark, cool sleeping environment to enable optimal sleep-cleansing (glymphatic system)',
        'Structure short active walking breaks to maximize immediate blood-oxygen delivery to your brain'
      ]
    },
    stomach: {
      foodsToIncrease: [
        'Probiotic-supportive plain yogurts or kefir to nourish gut microflora',
        'Baked apples, pureed squashes, and comforting soft-cooked oatmeal',
        'Fresh ginger-infused water to organically relieve stomach irritation',
        'Well-cooked lean poultry or gentle vegetable broths'
      ],
      foodsToAvoid: [
        'Highly acidic lemon/citrus juices, hot spicy hashes, and raw peppercorns',
        'Deep greasy fries, oily meats, or processed cheeses that delay digestion',
        'Carbonated sodas, strong caffeinated coffees, or ice-cold beverages with meals'
      ],
      lifestyleSuggestions: [
        'Transition to eating 5 small, frequent meals throughout the day rather than 3 heavy portions',
        'Remain comfortably upright for at least 2 to 3 hours after swallowing meals to prevent reflux',
        'Chew every bite of sustenance slowly to pre-digest nutrients with natural enzymes'
      ]
    },
    general: {
      foodsToIncrease: [
        'Abundant fresh green leaf items, wholesome lentils, and fiber vegetables',
        'Intact antioxidant-rich seasonal fruits (berries, melons, citrus)',
        'Consistent sipping of warm water or low-mineral fluids throughout your active hours',
        'Nuts, seeds, and healthy legumes for sustainable cell energy'
      ],
      foodsToAvoid: [
        'Ultra-processed chemicals, deep salted snacks, and boxed preservative meals',
        'Refined table sugar and corn sweeteners',
        'Heavy carbonated beverages or artificial dye formulas'
      ],
      lifestyleSuggestions: [
        'Maintain a rhythmic sleep schedule, hitting consistent bedtimes',
        'Engage 20 minutes a day in outdoor walking to keep circulation agile',
        'Incorporate daily silent mindfulness or stress reduction intervals'
      ]
    }
  };

  // 2. Select the diet plan. Prioritize the AI's custom generated diet plan from the report,
  // then fallback to our robust organ-specific database.
  const foodsToIncrease = result.dietPlan?.foodsToIncrease?.length
    ? result.dietPlan.foodsToIncrease
    : (defaultDietPlan[organ] || defaultDietPlan.general).foodsToIncrease;

  const foodsToAvoid = result.dietPlan?.foodsToAvoid?.length
    ? result.dietPlan.foodsToAvoid
    : (defaultDietPlan[organ] || defaultDietPlan.general).foodsToAvoid;

  const lifestyleSuggestions = result.dietPlan?.lifestyleSuggestions?.length
    ? result.dietPlan.lifestyleSuggestions
    : (defaultDietPlan[organ] || defaultDietPlan.general).lifestyleSuggestions;

  const toggleComplete = (key: string) => {
    setCompletedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div 
      id="diet-lifestyle-generator-panel" 
      className="bg-black/55 border border-white/10 rounded-2xl p-5 md:p-6 space-y-6 shadow-xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-36 h-36 bg-brand-500/5 rounded-full blur-2xl pointer-events-none"></div>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4.5">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-xl border border-emerald-500/20">
            <Apple className="w-5 h-5 shrink-0" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white tracking-tight">Diet & Lifestyle Roadmap</h3>
              <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-400/15 px-1.5 py-0.5 rounded border border-emerald-400/25">
                Educational
              </span>
            </div>
            <p className="text-[11px] text-gray-300 font-medium">
              Tailored dietary and lifestyle support derived from diagnosis findings for <span className="text-white font-bold">{diseaseName}</span>
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 bg-brand-500/15 border border-brand-500/25 text-brand-300 px-3 py-1.5 rounded-lg text-[10px] font-bold self-start sm:self-center">
          <Sparkles className="w-3 h-3 shrink-0 animate-pulse" />
          Patient-Tailored Roadmap
        </div>
      </div>

      {/* Structured Recommendation Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Case 1: Foods to Increase */}
        <div className="bg-emerald-950/20 border border-emerald-500/15 rounded-xl p-4 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-1.5 border-b border-emerald-500/20">
              <Apple className="w-4 h-4 text-emerald-400 shrink-0" />
              <h4 className="text-xs font-black text-emerald-200">Helpful Nutrition (To Increase)</h4>
            </div>
            <p className="text-[10px] text-gray-400 leading-normal">
              Incorporate these nutrient-dense elements to help nourish and support your body functions.
            </p>
            <ul className="space-y-2.5">
              {foodsToIncrease.map((food, idx) => {
                const itemKey = `increase-${idx}`;
                return (
                  <li 
                    key={itemKey} 
                    onClick={() => toggleComplete(itemKey)}
                    className="flex items-start gap-2.5 cursor-pointer text-[11px] leading-relaxed transition-colors select-none"
                  >
                    <input 
                      type="checkbox" 
                      checked={!!completedItems[itemKey]}
                      onChange={() => {}} // taken care of by clicking the parent li
                      className="mt-0.5 pointer-events-none AccentColor-emerald-500 rounded border-gray-600 bg-black/45"
                    />
                    <span className={`${completedItems[itemKey] ? 'line-through text-gray-455' : 'text-gray-200 font-medium'}`}>
                      {food}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="pt-2 text-[9px] text-emerald-400/70 font-bold flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            Supports cell rebuilding
          </div>
        </div>

        {/* Case 2: Foods to Avoid */}
        <div className="bg-orange-950/20 border border-orange-500/15 rounded-xl p-4 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-1.5 border-b border-orange-500/20">
              <Ban className="w-4 h-4 text-orange-400 shrink-0" />
              <h4 className="text-xs font-black text-orange-200">Avoid or Minimize</h4>
            </div>
            <p className="text-[10px] text-gray-400 leading-normal">
              Limit these foods or additives to prevent unnecessary chemical or systemic stress on your parameters.
            </p>
            <ul className="space-y-2.5">
              {foodsToAvoid.map((food, idx) => {
                const itemKey = `avoid-${idx}`;
                return (
                  <li 
                    key={itemKey} 
                    onClick={() => toggleComplete(itemKey)}
                    className="flex items-start gap-2.5 cursor-pointer text-[11px] leading-relaxed transition-colors select-none"
                  >
                    <input 
                      type="checkbox" 
                      checked={!!completedItems[itemKey]}
                      onChange={() => {}}
                      className="mt-0.5 pointer-events-none AccentColor-orange-500 rounded border-gray-600 bg-black/45"
                    />
                    <span className={`${completedItems[itemKey] ? 'line-through text-gray-455' : 'text-gray-200 font-medium'}`}>
                      {food}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="pt-2 text-[9px] text-orange-400/70 font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Prevents molecular spikes
          </div>
        </div>

        {/* Case 3: Lifestyle Suggestions */}
        <div className="bg-sky-950/20 border border-sky-500/15 rounded-xl p-4 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-1.5 border-b border-sky-500/20">
              <Activity className="w-4 h-4 text-sky-400 shrink-0" />
              <h4 className="text-xs font-black text-sky-200">Daily Lifestyle Routines</h4>
            </div>
            <p className="text-[10px] text-gray-400 leading-normal">
              Simple everyday habits, sleep postures, or activities to encourage wellness pacing at home.
            </p>
            <ul className="space-y-2.5">
              {lifestyleSuggestions.map((lifestyle, idx) => {
                const itemKey = `lifestyle-${idx}`;
                return (
                  <li 
                    key={itemKey} 
                    onClick={() => toggleComplete(itemKey)}
                    className="flex items-start gap-2.5 cursor-pointer text-[11px] leading-relaxed transition-colors select-none"
                  >
                    <input 
                      type="checkbox" 
                      checked={!!completedItems[itemKey]}
                      onChange={() => {}}
                      className="mt-0.5 pointer-events-none AccentColor-sky-500 rounded border-gray-600 bg-black/45"
                    />
                    <span className={`${completedItems[itemKey] ? 'line-through text-gray-455' : 'text-gray-200 font-medium'}`}>
                      {lifestyle}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="pt-2 text-[9px] text-sky-400/70 font-bold flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" />
            Builds systemic stamina
          </div>
        </div>

      </div>

      {/* Prominent Educational Notice (Explicit mandate) */}
      <div className="bg-brand-500/5 border border-brand-500/15 rounded-xl p-3.5 flex items-start gap-3">
        <BookOpen className="w-5 h-5 text-brand-500 shrink-0 mt-0.5 animate-pulse" />
        <div className="space-y-0.5">
          <h5 className="text-[10px] font-extrabold text-brand-300 uppercase tracking-widest">
            Educational Reference Context
          </h5>
          <p className="text-[10px] text-gray-300 leading-relaxed font-medium">
            Disclaimer: These recommendations are strictly intended as dietary and wellness information to demystify clinical indicators. They are <span className="text-white font-bold font-underline decoration-brand-500">not formal medical advice or prescription therapy</span>. Always check with your physician before modifying foods or entering physical regimens, particularly to avoid conflicts with pharmaceutical prescriptions.
          </p>
        </div>
      </div>
    </div>
  );
}
