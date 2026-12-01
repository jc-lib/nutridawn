import { useState } from 'react';
import { ChevronDown, ShieldAlert, X } from 'lucide-react';
import type { Language } from '../types/nutridawn';

interface MethodologyModalProps {
  lang: Language;
  onClose: () => void;
}

interface StandardRow {
  modeEn: string;
  modeBn: string;
  refEn: string;
  refBn: string;
  limitsEn: string;
  limitsBn: string;
  excludedEn: string;
  excludedBn: string;
}

const WELLNESS_TABLE: StandardRow[] = [
  {
    modeEn: 'Everyday Wellness',
    modeBn: 'সাধারণ দৈনন্দিন সুস্বাস্থ্য',
    refEn: 'WHO & ICMR–NIN 2024 Balanced Plate',
    refBn: 'WHO ও ICMR–NIN ২০২৪ সুষম খাদ্য নীতি',
    limitsEn: '280–420 kcal · 12–20g protein · whole grains + produce',
    limitsBn: '২৮০–৪২০ কিলোক্যালরি · ১২–২০g প্রোটিন · গোটা শস্য ও সবজি',
    excludedEn: 'None (emphasizes minimal ultra-processed foods)',
    excludedBn: 'বিশেষ নিষেধাজ্ঞা নেই (প্রক্রিয়াজাত খাবার কম)',
  },
  {
    modeEn: 'Blood Sugar Care (Low-GI)',
    modeBn: 'রক্তে শর্করা নিয়ন্ত্রণ (লো-জিআই)',
    refEn: 'ADA & Glycemic Index Foundation (GI < 55)',
    refBn: 'ADA ও গ্লাইসেমিক ইনডেক্স মানদণ্ড (GI < ৫৫)',
    limitsEn: 'Target GI < 55 · 0g added sugar · ≥ 10g protein + soluble fiber',
    limitsBn: 'লক্ষ্য GI < ৫৫ · ০g বাড়তি চিনি · ≥ ১০g প্রোটিন ও ফাইবার',
    excludedEn: 'Refined sugar, jaggery (gur), honey, white bread, maida, syrups',
    excludedBn: 'চিনি, গুড়, মধু, সাদা পাউরুটি, ময়দা ও মিষ্টি সিরাপ',
  },
  {
    modeEn: 'Heart & Blood Pressure (Low-Salt)',
    modeBn: 'হৃদযন্ত্র ও রক্তচাপ যত্ন (কম লবণ)',
    refEn: 'AHA & DASH Low-Sodium Guidelines',
    refBn: 'AHA ও DASH কম-সোডিয়াম নির্দেশিকা',
    limitsEn: '< 350–400 mg sodium/meal (≤ 1/4 tsp salt) · high potassium herbs',
    limitsBn: 'প্রতি বেলায় < ৩৫০–৪০০mg সোডিয়াম (≤ ১/৪ চা চামচ নুন)',
    excludedEn: 'Pickles, papad, processed cheese, salted butter, soy sauce, baking soda',
    excludedBn: 'আচার, পাঁপড়, প্রসেসড চিজ, নোনতা মাখন, সয়া সস, বেকিং সোডা',
  },
  {
    modeEn: 'Light & Easy Digestion',
    modeBn: 'সহজপাচ্য ও অ্যাসিডিটি-মুক্ত',
    refEn: 'Alkaline-Leaning GERD / Gentle Gut Guide',
    refBn: 'সহজপাচ্য ও অ্যাসিডিটি-মুক্ত খাদ্য নির্দেশিকা',
    limitsEn: 'Soft-cooked, non-greasy, mild spices, low acid load',
    limitsBn: 'নরম রান্না, কম তেল, হালকা মশলা ও কম অ্যাসিডযুক্ত উপকরণ',
    excludedEn: 'Deep-fried foods, red chili powder, vinegar, heavy cream, raw onion',
    excludedBn: 'ডুবো তেলে ভাজা, শুকনো লঙ্কা গুঁড়ো, ভিনিগার, ভারী ক্রিম, কাঁচা পেঁয়াজ',
  },
  {
    modeEn: 'Hormonal & Thyroid Balance',
    modeBn: 'হরমোন ও থাইরয়েড ভারসাম্য',
    refEn: 'Anti-Inflammatory Micronutrient Framework',
    refBn: 'অ্যান্টি-ইনফ্ল্যামেটরি মাইক্রোনিউট্রিয়েন্ট নীতি',
    limitsEn: 'Focus on selenium, zinc, omega-3 seeds & intact fiber',
    limitsBn: 'সেলেনিয়াম, জিঙ্ক, ওমেগা-৩ বীজ ও গোটা শস্যের ফাইবার',
    excludedEn: 'Maida, sugary spreads, deep-fried snacks, large raw crucifers',
    excludedBn: 'ময়দা, মিষ্টি স্প্রেড, ডুবো তেলে ভাজা ও অতিরিক্ত কাঁচা কপি',
  },
  {
    modeEn: 'Weight & Steady Energy',
    modeBn: 'ওজন ও দীর্ঘস্থায়ী শক্তি নিয়ন্ত্রণ',
    refEn: 'High-Satiety Moderate Energy Density Guide',
    refBn: 'উচ্চ-তৃপ্তি ও পরিমিত ক্যালরি নীতি',
    limitsEn: '260–380 kcal · high protein-to-calorie ratio · ≤ 1 tsp added oil',
    limitsBn: '২৬০–৩৮০ কিলোক্যালরি · উচ্চ প্রোটিন · ≤ ১ চা চামচ তেল',
    excludedEn: 'Heavy cream, deep frying, refined sugar, mayonnaise',
    excludedBn: 'ভারী ক্রিম, ডুবো ভাজা, সাদা চিনি ও মেয়োনিজ',
  },
];

const FAQ_ITEMS = [
  {
    qEn: 'How does NutriDawn generate recipes and check ingredient safety?',
    qBn: 'NutriDawn কীভাবে রেসিপি তৈরি করে এবং উপকরণের নিরাপত্তা যাচাই করে?',
    aEn: 'Live requests run through our server-side culinary pipeline (primary Groq via Cloudflare proxy, automatic Gemini backup, and curated offline pantry classics when offline). Every live recipe is screened by a server-side Ingredient Safety Validator against the active Wellness Mode’s exclusion list; if a banned ingredient appears (such as sugar or maida in Low-GI mode), the server automatically requests a corrected replacement.',
    aBn: 'লাইভ অনুরোধগুলো আমাদের সার্ভার-ভিত্তিক সিস্টেমে (প্রাথমিকভাবে ক্লাউডফ্লেয়ার প্রক্সি দিয়ে গ্রোক, ব্যাকআপে জেমিনি এবং অফলাইনে বাছাই করা ঘরোয়া প্যান্ট্রি পদ) তৈরি হয়। প্রতিটি লাইভ রেসিপি আমাদের সার্ভার ভ্যালিডেটরে নিষিদ্ধ উপকরণের তালিকা দিয়ে যাচাই করা হয় (যেমন লো-জিআই মোডে চিনি বা ময়দা থাকলে তা বাতিল করে নিরাপদ বিকল্প চাওয়া হয়)।',
  },
  {
    qEn: 'How accurate are the calories, protein, carbs, and fat numbers?',
    qBn: 'ক্যালরি, প্রোটিন, শর্করা ও ফ্যাটের হিসাব কতটা নির্ভুল?',
    aEn: 'Macro figures are culinary estimates aligned with standard food composition references (ICMR–NIN Indian Food Composition Tables and USDA FoodData Central). Because home spoon sizes, grain brands, milk fat %, and cooking oil pours vary, real-world values typically have a ±10% to ±15% variance. Treat them as reliable everyday planning guides—not laboratory assays.',
    aBn: 'পুষ্টির হিসাবগুলো ICMR–NIN এবং USDA খাদ্য-পুষ্টি সারণীর ভিত্তিতে আনুমানিক পরিমাপ। ঘরের চামচের মাপ, ব্র্যান্ড বা তেলের পরিমাণের তারতম্যে প্রকৃত মান ±১০% থেকে ±১৫% কমবেশি হতে পারে। এগুলো দৈনন্দিন পরিকল্পনার নির্ভরযোগ্য নির্দেশিকা, তবে ল্যাবরেটরি পরিমাপ নয়।',
  },
  {
    qEn: 'What can NutriDawn NOT serve? (Contraindications & Limits)',
    qBn: 'কোন কোন ক্ষেত্রে NutriDawn ব্যবহার করা উচিত নয়?',
    aEn: 'NutriDawn is a general wellness tool and cannot prescribe medical nutrition therapy. Do NOT rely solely on this app for: (1) Stage 3–5 Chronic Kidney Disease (strict potassium/phosphorus/fluid caps), (2) Severe anaphylactic food allergies (always verify packaged labels for nuts, gluten, dairy, soy, or eggs), (3) Type 1 diabetes insulin-to-carb dosing, (4) Clinical pregnancy/gestational diabetes prescriptions, or (5) Oncology, liver failure, or post-surgical recovery diets.',
    aBn: 'NutriDawn সাধারণ সুস্বাস্থ্যের সহায়ক—এটি চিকিৎসা-প্রেসক্রিপশন নয়। নিম্নলিখিত ক্ষেত্রে শুধুমাত্র এই অ্যাপের ওপর নির্ভর করবেন না: (১) কিডনির জটিল রোগ (পটাশিয়াম/ফসফরাস সীমাবদ্ধতা), (২) তীব্র ফুড অ্যালার্জি, (৩) টাইপ-১ ডায়াবেটিসের ইনসুলিন ডোজ নির্ধারণ, (৪) গর্ভাবস্থার বিশেষ ক্লিনিক্যাল ডায়েট, অথবা (৫) ক্যান্সার, লিভার বা অপারেশন-পরবর্তী বিশেষ পথ্য।',
  },
  {
    qEn: 'Are the offline Pantry Classics safe for everyone in a family?',
    qBn: 'অফলাইন ঘরোয়া প্যান্ট্রি পদগুলো কি পরিবারের সবার জন্য নিরাপদ?',
    aEn: 'Yes for baseline everyday wellness: our offline Pantry Classics are hand-curated using whole grains, legumes, herbs, and zero refined sugar or excess salt so they suit kids, adults, seniors, and baseline Type 2 diabetes or high blood pressure households. Still, adjust textures (e.g., light steaming of sprouts for seniors) and check personal allergies.',
    aBn: 'সাধারণ পারিবারিক সুস্বাস্থ্যের জন্য হ্যাঁ—অফলাইন ঘরোয়া পদগুলো গোটা শস্য, ডাল, শাকসবজি দিয়ে চিনিছাড়া ও কম লবণে সাজানো হয়েছে, যাতে শিশু, প্রবীণ এবং সাধারণ ডায়াবেটিস বা উচ্চ রক্তচাপের সদস্যরাও খেতে পারেন। তবে ব্যক্তিগত অ্যালার্জি ও চিবিয়ে খাওয়ার সুবিধার কথা অবশ্যই খেয়াল রাখবেন।',
  },
];

export function MethodologyModal({ lang, onClose }: MethodologyModalProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'bn'
          ? 'পুষ্টি মানদণ্ড, পদ্ধতি ও ডিসক্লেমার'
          : 'Nutrition Standards, Methodology & Disclaimer'
      }
      className="fixed inset-0 z-50 bg-[#2d0b10]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#fff8f7] border border-[#e2bfb8] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#e2bfb8] bg-[#fff0f0] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#ae2818]">
              {lang === 'bn'
                ? 'পুষ্টি মানদণ্ড, পদ্ধতি ও স্বচ্ছতা ডিসক্লেমার'
                : 'Nutrition Standards, Methodology & Clinical Disclaimer'}
            </h2>
            <p className="text-xs sm:text-sm text-[#4f3733] mt-0.5">
              {lang === 'bn'
                ? 'কীভাবে রেসিপি ও পুষ্টির হিসাব তৈরি হয়, কী যাচাই করা হয় এবং আমাদের সীমাবদ্ধতা কী।'
                : 'Full transparency on how recipes and macros are estimated, enforced guardrails, and what this tool cannot replace.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg bg-white border border-[#e2bfb8] flex items-center justify-center text-[#ae2818] hover:bg-[#ffe1e2] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Critical Scope Notice */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#ffdadb]/65 border border-[#a33948]/40 flex items-start gap-3.5">
            <ShieldAlert className="w-5 h-5 text-[#ae2818] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm text-[#2d0b10]">
              <p className="font-bold">
                {lang === 'bn'
                  ? 'গুরুত্বপূর্ণ চিকিৎসা-সংক্রান্ত সতর্কতা'
                  : 'Important Scope & Medical Boundary'}
              </p>
              <p className="text-[#4f3733] leading-relaxed">
                {lang === 'bn'
                  ? 'NutriDawn দৈনন্দিন স্বাস্থ্যকর সকালের জলখাবার পরিকল্পনায় সাহায্য করে। এখানে প্রদত্ত প্রোটিন, শর্করা, ফ্যাট ও ক্যালরির মান আনুমানিক (±১০–১৫% তারতম্য হতে পারে) এবং এটি কোনো চিকিৎসক বা রেজিস্টার্ড ডায়েটিশিয়ানের বিকল্প নয়।'
                  : 'NutriDawn supports everyday healthy breakfast planning. All calorie, protein, carb, and fat figures are culinary estimates (±10–15% real-world variance) rather than laboratory measurements, and never replace individualized care from your physician or registered dietitian.'}
              </p>
            </div>
          </div>

          {/* Wellness Modes Reference Table */}
          <div className="space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-[#2d0b10]">
              {lang === 'bn'
                ? 'স্বাস্থ্য মোড অনুযায়ী পুষ্টি মানদণ্ড ও নিষিদ্ধ উপকরণ তালিকা'
                : 'Wellness Mode Standards & Enforced Exclusion Guardrails'}
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#e2bfb8] bg-white">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#fff0f0] border-b border-[#e2bfb8] text-[#ae2818]">
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'স্বাস্থ্য মোড' : 'Wellness Mode'}
                    </th>
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'রেফারেন্স মানদণ্ড' : 'Reference Framework'}
                    </th>
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'সকালের লক্ষ্য সীমা' : 'Target Meal Limits'}
                    </th>
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'কঠোরভাবে বর্জিত উপকরণ' : 'Strictly Excluded'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ffe1e2]">
                  {WELLNESS_TABLE.map((row) => (
                    <tr key={row.modeEn} className="align-top">
                      <td className="py-3 px-4 font-semibold text-[#2d0b10]">
                        {lang === 'bn' ? row.modeBn : row.modeEn}
                      </td>
                      <td className="py-3 px-4 text-[#4f3733]">
                        {lang === 'bn' ? row.refBn : row.refEn}
                      </td>
                      <td className="py-3 px-4 text-[#4f3733] font-mono tabular-nums text-xs">
                        {lang === 'bn' ? row.limitsBn : row.limitsEn}
                      </td>
                      <td className="py-3 px-4 text-[#a33948]">
                        {lang === 'bn' ? row.excludedBn : row.excludedEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transparent FAQ Accordion */}
          <div className="space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-[#2d0b10]">
              {lang === 'bn'
                ? 'প্রায়শই জিজ্ঞাসিত প্রশ্ন (স্বচ্ছতা ও সীমাবদ্ধতা)'
                : 'Frequently Asked Questions — Methodology & Limitations'}
            </h3>
            <div className="space-y-2.5">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-[#e2bfb8] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#fff0f0]/60 transition-colors"
                    >
                      <span className="text-sm font-bold text-[#2d0b10]">
                        {lang === 'bn' ? item.qBn : item.qEn}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#ae2818] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-sm text-[#4f3733] leading-relaxed border-t border-[#ffe1e2]">
                        {lang === 'bn' ? item.aBn : item.aEn}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
