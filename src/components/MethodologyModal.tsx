import { useState } from 'react';
import { ArrowRight, ChevronDown, ShieldAlert, Workflow, X } from 'lucide-react';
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

const HOW_IT_WORKS_STEPS = [
  {
    num: '1',
    en: 'Preferences & Pantry',
    bn: 'পছন্দ ও ঘরের উপকরণ',
  },
  {
    num: '2',
    en: 'Constraint & Safety Check',
    bn: 'বিধিনিষেধ ও নিরাপত্তা যাচাই',
  },
  {
    num: '3',
    en: 'AI Generates 3 Options',
    bn: 'এআই ৩টি পদ তৈরি করে',
  },
  {
    num: '4',
    en: 'Guardrail & Macro Match',
    bn: 'গার্ডরেল ও পুষ্টি মিল',
  },
  {
    num: '5',
    en: 'Recipes + Grocery Options',
    bn: 'রেসিপি ও বাজারের তালিকা',
  },
];

const CONSTRAINT_TABLE: StandardRow[] = [
  {
    modeEn: 'Everyday Balanced Breakfast',
    modeBn: 'সাধারণ দৈনন্দিন সকালের খাবার',
    refEn: 'WHO & ICMR–NIN Balanced Morning Plate Principle',
    refBn: 'WHO ও ICMR–NIN সুষম খাদ্য নীতি',
    limitsEn: 'Balanced macros · whole grains + produce · realistic prep time',
    limitsBn: 'সুষম পুষ্টি · গোটা শস্য ও সবজি · বাস্তবসম্মত প্রস্তুতির সময়',
    excludedEn: 'None (emphasizes wholesome household staples)',
    excludedBn: 'বিশেষ নিষেধাজ্ঞা নেই (ঘরোয়া সুষম উপকরণ)',
  },
  {
    modeEn: 'No Added Sugar & Low-GI Ingredients',
    modeBn: 'চিনি বর্জিত ও লো-জিআই উপাদান',
    refEn: 'Low Glycemic Index (GI < 55) Culinary Framework',
    refBn: 'লো গ্লাইসেমিক ইনডেক্স (GI < ৫৫) খাদ্য নির্দেশিকা',
    limitsEn: '≤ 460 kcal · ≥ 10g protein · 0g added sugar + soluble fiber',
    limitsBn: '≤ ৪৬০ কিলোক্যালরি · ≥ ১০g প্রোটিন · ০g বাড়তি চিনি ও ফাইবার',
    excludedEn: 'Refined sugar, jaggery (gur), honey, white bread, maida, cornflakes, syrups',
    excludedBn: 'চিনি, গুড়, মধু, সাদা পাউরুটি, ময়দা, কর্নফ্লেক্স ও মিষ্টি সিরাপ',
  },
  {
    modeEn: 'Low-Salt & Mild-Sodium Prep',
    modeBn: 'কম লবণ ও হালকা মশলাযুক্ত',
    refEn: 'DASH-Inspired Mild-Sodium Culinary Principle',
    refBn: 'DASH-অনুপ্রাণিত কম-সোডিয়াম রন্ধন নীতি',
    limitsEn: '≤ 1/4 tsp salt · seasoned with roasted cumin, herbs & lemon',
    limitsBn: '≤ ১/৪ চা চামচ নুন · ভাজা জিরে, ভেষজ ও লেবুর স্বাদ',
    excludedEn: 'Pickles, papad, processed cheese, salted butter, soy sauce, chanachur, sev',
    excludedBn: 'আচার, পাঁপড়, প্রসেসড চিজ, নোনতা মাখন, সয়া সস, চানাচুর, ভুজিয়া',
  },
  {
    modeEn: 'Light, Non-Greasy & Easy-to-Digest',
    modeBn: 'হালকা, কম তেল ও সহজপাচ্য',
    refEn: 'Gentle Non-Irritant Morning Preparation Framework',
    refBn: 'সহজপাচ্য ও কম-মশলাযুক্ত সকালের নির্দেশিকা',
    limitsEn: 'Steamed, cold-soaked, or lightly sautéed · mild spices · low oil',
    limitsBn: 'ভাপানো, ভেজানো বা হালকা সাঁতলানো · হালকা মশলা · কম তেল',
    excludedEn: 'Deep-fried items, luchi, puri, pakora, red chili powder, dried chili, vinegar, heavy cream',
    excludedBn: 'ডুবো তেলে ভাজা, লুচি, পুরি, পকোড়া, লঙ্কা গুঁড়ো, শুকনো লঙ্কা, ভিনিগার, ক্রিম',
  },
  {
    modeEn: 'Whole-Grain, Seed & High-Fiber Focus',
    modeBn: 'গোটা শস্য, বীজ ও উচ্চ ফাইবারযুক্ত',
    refEn: 'Whole-Grain, Omega-3 Seed & Dietary Fiber Framework',
    refBn: 'গোটা শস্য, ওমেগা-৩ বীজ ও ফাইবার নীতি',
    limitsEn: 'Mandatory whole grain, sprouted pulse, or seed (oats, daliya, chire, ragi, flax, chia)',
    limitsBn: 'আবশ্যিক গোটা শস্য, অঙ্কুরিত ডাল বা বীজ (ওটস, ডালিয়া, চিঁড়ে, রাগি, তিসি, চিয়া)',
    excludedEn: 'Maida, white bread, sugary spreads, cornflakes, refined sugar, deep-fried snacks',
    excludedBn: 'ময়দা, সাদা পাউরুটি, মিষ্টি স্প্রেড, কর্নফ্লেক্স, সাদা চিনি ও ডুবো ভাজা',
  },
  {
    modeEn: 'Light Calorie & High-Satiety Portion',
    modeBn: 'পরিমিত ক্যালোরি ও দীর্ঘস্থায়ী তৃপ্তি',
    refEn: 'Moderate-Calorie High-Satiety Portion Band',
    refBn: 'পরিমিত ক্যালোরি ও উচ্চ-তৃপ্তি নীতি',
    limitsEn: '≤ 410 kcal · ≥ 10g protein · high fiber · ≤ 1 tsp added oil/ghee',
    limitsBn: '≤ ৪১০ কিলোক্যালরি · ≥ ১০g প্রোটিন · উচ্চ ফাইবার · ≤ ১ চা চামচ তেল/ঘি',
    excludedEn: 'Heavy cream, malai, mayonnaise, refined sugar, deep frying, luchi, puri',
    excludedBn: 'ভারী ক্রিম, মালাই, মেয়োনিজ, সাদা চিনি, ডুবো ভাজা, লুচি, পুরি',
  },
];

const FAQ_ITEMS = [
  {
    qEn: 'How does NutriDawn personalise recipes and enforce runtime guardrails?',
    qBn: 'NutriDawn কীভাবে রেসিপি সাজায় এবং রানটাইম গার্ডরেল যাচাই করে?',
    aEn: 'Your selected preferences, time limits, and ingredient constraints are converted into structured culinary instructions for the AI (via free built-in Cloudflare proxy or optional BYOK Groq/Gemini keys). Before any meal card renders, a deterministic client-side validator (validateMealPlan) checks: (1) strict user-supplied ingredient exclusions and dietary rules, (2) calorie ceilings and ≥ 10g protein floors, (3) 4-4-9 macro math consistency (auto-correcting >15% drift), (4) ingredient-to-step cross-verification and realistic prep durations, and (5) regional cuisine purity. If a draft fails, NutriDawn automatically retries once with violation feedback or falls back to verified offline classics.',
    aBn: 'আপনার নির্বাচিত পছন্দ, প্রস্তুতির সময় এবং উপাদান-সংক্রান্ত বিধিনিষেধ এআই-এর জন্য সুগঠিত নির্দেশিকায় রূপান্তরিত হয় (ফ্রি ক্লাউডফ্লেয়ার প্রক্সি বা ঐচ্ছিক Groq/Gemini কী-এর মাধ্যমে)। কার্ড দেখানোর আগে ব্রাউজারের নির্ধারিত ভ্যালিডেটর (validateMealPlan) যাচাই করে: (১) বর্জিত উপকরণ ও খাদ্যাভ্যাস, (২) ক্যালোরি সীমা ও ন্যূনতম ১০g প্রোটিন, (৩) ৪-৪-৯ ম্যাক্রো গণিতের নির্ভুলতা, (৪) উপকরণ ও রান্নার ধাপের পারস্পরিক মিল এবং বাস্তবসম্মত সময়, এবং (৫) আঞ্চলিক খাবারের বিশুদ্ধতা। কোনো ত্রুটি ধরা পড়লে স্বয়ংক্রিয়ভাবে একবার পুনরায় চেষ্টা করে অথবা যাচাইকৃত অফলাইন পদ দেখায়।',
  },
  {
    qEn: 'How accurate are the calories, protein, carbs, and fat numbers?',
    qBn: 'ক্যালরি, প্রোটিন, শর্করা ও ফ্যাটের হিসাব কতটা নির্ভুল?',
    aEn: 'Macro figures are culinary planning estimates aligned with standard food composition references (ICMR–NIN Indian Food Composition Tables and USDA FoodData Central) and checked against the 4-4-9 Atwater factor. Because home spoon sizes, grain brands, and cooking oil pours vary, real-world values typically have a ±10% to ±15% variance. Treat them as practical everyday planning guides—not laboratory assays.',
    aBn: 'পুষ্টির হিসাবগুলো ICMR–NIN এবং USDA খাদ্য-পুষ্টি সারণীর ভিত্তিতে আনুমানিক পরিকল্পনা নির্দেশিকা এবং ৪-৪-৯ সূত্র অনুযায়ী যাচাইকৃত। ঘরের চামচের মাপ, ব্র্যান্ড বা তেলের পরিমাণের তারতম্যে প্রকৃত মান ±১০% থেকে ±১৫% কমবেশি হতে পারে। এগুলো দৈনন্দিন পরিকল্পনার সহায়ক, ল্যাবরেটরি পরিমাপ নয়।',
  },
  {
    qEn: 'What is NutriDawn NOT designed for? (Scope & Boundaries)',
    qBn: 'কোন কোন ক্ষেত্রে NutriDawn ব্যবহার করা উচিত নয়?',
    aEn: 'NutriDawn is a personalised breakfast planning tool—not an AI dietitian or medical nutrition therapy system. User-supplied dietary constraints filter ingredients for everyday convenience, but you should NOT rely solely on this app for: (1) Stage 3–5 Chronic Kidney Disease (strict potassium/phosphorus/fluid caps), (2) Severe anaphylactic food allergies (always verify packaged labels for nuts, gluten, dairy, soy, or eggs), (3) Type 1 diabetes insulin-to-carb dosing, (4) Clinical pregnancy/gestational prescriptions, or (5) Oncology, liver failure, or post-surgical recovery diets.',
    aBn: 'NutriDawn একটি পার্সোনালাইজড ব্রেকফাস্ট প্ল্যানার—এটি কোনো এআই ডায়েটিশিয়ান বা চিকিৎসা-প্রেসক্রিপশন সিস্টেম নয়। নিম্নলিখিত ক্ষেত্রে শুধুমাত্র এই অ্যাপের ওপর নির্ভর করবেন না: (১) কিডনির জটিল রোগ (পটাশিয়াম/ফসফরাস সীমাবদ্ধতা), (২) তীব্র ফুড অ্যালার্জি (প্যাকেটের লেবেল অবশ্যই যাচাই করুন), (৩) টাইপ-১ ডায়াবেটিসের ইনসুলিন ডোজ নির্ধারণ, (৪) গর্ভাবস্থার বিশেষ ক্লিনিক্যাল ডায়েট, অথবা (৫) ক্যান্সার, লিভার বা অপারেশন-পরবর্তী বিশেষ পথ্য।',
  },
  {
    qEn: 'Are the offline Pantry Classics suitable for everyday household use?',
    qBn: 'অফলাইন ঘরোয়া প্যান্ট্রি পদগুলো কি দৈনন্দিন ব্যবহারের উপযোগী?',
    aEn: 'Yes: our offline Pantry Classics are hand-curated using whole grains, pulses, herbs, and zero refined sugar or excess salt so they work reliably across regional Indian and Bengali kitchens. Still, adjust textures to personal preference and verify individual food allergies or intolerances.',
    aBn: 'হ্যাঁ—অফলাইন ঘরোয়া পদগুলো গোটা শস্য, ডাল ও শাকসবজি দিয়ে চিনিছাড়া ও পরিমিত লবণে সাজানো হয়েছে, যা বাঙালি ও ভারতীয় রান্নাঘরে সহজেই তৈরি করা যায়। তবে ব্যক্তিগত অ্যালার্জি বা অসহিষ্ণুতার বিষয়টি অবশ্যই খেয়াল রাখবেন।',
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
      className="fixed inset-0 z-50 bg-[#4E070C]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FFF9F3] border border-[#E2D5CD] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E2D5CD] bg-[#FFF3E8] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#D22701]">
              {lang === 'bn'
                ? 'পরিকল্পনা পদ্ধতি, গার্ডরেল ও ডিসক্লেমার'
                : 'Planning Methodology, Guardrails & Disclaimer'}
            </h2>
            <p className="text-xs sm:text-sm text-[#4A2511] mt-0.5">
              {lang === 'bn'
                ? 'কীভাবে সকালের পদ সাজানো হয়, কী যাচাই করা হয় এবং আমাদের সীমাবদ্ধতা কী।'
                : 'Full transparency on how breakfast ideas are personalised, enforced runtime guardrails, and scope boundaries.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg bg-white border border-[#E2D5CD] flex items-center justify-center text-[#D22701] hover:bg-[#FDE4CE] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Points 17 & 18: 5-Step How NutriDawn Works Flow */}
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E2D5CD] space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#D22701]">
              <Workflow className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'NutriDawn কীভাবে কাজ করে (৫-ধাপ প্রক্রিয়া)'
                  : 'How NutriDawn Works — 5-Step Personalised Pipeline'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {HOW_IT_WORKS_STEPS.map((step, idx) => (
                <div key={step.num} className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF3E8] border border-[#E2D5CD] text-xs font-semibold text-[#4E070C]">
                    <span className="w-5 h-5 rounded-full bg-[#D22701] text-white font-mono text-[11px] flex items-center justify-center shrink-0">
                      {step.num}
                    </span>
                    <span>{lang === 'bn' ? step.bn : step.en}</span>
                  </div>
                  {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF670E] shrink-0" />
                  )}
                </div>
              ))}
            </div>

            <p className="text-xs sm:text-sm text-[#4A2511] leading-relaxed">
              {lang === 'bn'
                ? 'আপনার নির্বাচিত পছন্দ, প্রস্তুতির সময় এবং উপাদান-সংক্রান্ত বিধিনিষেধগুলো এআই-এর জন্য সুগঠিত নির্দেশিকায় রূপান্তরিত হয়—যাতে প্রতিটি সুপারিশ আপনার রান্নাঘরের সময় ও চাহিদার সাথে সামঞ্জস্যপূর্ণ থাকে।'
                : 'Your selected preferences, preparation window, and ingredient constraints are translated into structured culinary instructions for the AI—ensuring every suggestion respects your kitchen schedule and dietary rules without exposing raw system prompts.'}
            </p>
          </div>

          {/* Critical Scope Notice */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#FDE4CE]/70 border border-[#D99000]/45 flex items-start gap-3.5">
            <ShieldAlert className="w-5 h-5 text-[#D22701] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm text-[#4E070C]">
              <p className="font-bold">
                {lang === 'bn'
                  ? 'গুরুত্বপূর্ণ ব্যবহার-সীমা ও ডিসক্লেমার'
                  : 'Important Scope & Non-Medical Boundary'}
              </p>
              <p className="text-[#4A2511] leading-relaxed">
                {lang === 'bn'
                  ? 'NutriDawn একটি পার্সোনালাইজড ব্রেকফাস্ট প্ল্যানার, যা আপনার পছন্দ ও উপাদান-সংক্রান্ত বিধিনিষেধ অনুযায়ী সকালের খাবারের পরিকল্পনায় সাহায্য করে। এখানে প্রদত্ত পুষ্টির মান আনুমানিক (±১০–১৫% তারতম্য হতে পারে) এবং এটি কোনো চিকিৎসক বা ডায়েটিশিয়ানের বিকল্প নয়।'
                  : 'NutriDawn is an intelligent personalised breakfast planner that filters recipes based on user-supplied preferences and ingredient constraints. All calorie, protein, carb, and fat figures are culinary estimates (±10–15% real-world variance) rather than laboratory measurements, and never replace individualized care from your physician or registered dietitian.'}
              </p>
            </div>
          </div>

          {/* Dietary Constraints Reference Table */}
          <div className="space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-[#4E070C]">
              {lang === 'bn'
                ? 'খাদ্য ও উপাদান পছন্দ অনুযায়ী গার্ডরেল তালিকা'
                : 'User-Supplied Dietary Constraints & Enforced Runtime Guardrails'}
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#E2D5CD] bg-white">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#FFF3E8] border-b border-[#E2D5CD] text-[#D22701]">
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'উপাদান পছন্দ' : 'Dietary Constraint'}
                    </th>
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'রেফারেন্স নীতি' : 'Reference Principle'}
                    </th>
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'যাচাইকৃত সীমা' : 'Enforced Bounds'}
                    </th>
                    <th className="py-3 px-4 font-bold">
                      {lang === 'bn' ? 'বর্জিত উপকরণ' : 'Strictly Filtered Out'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D5CD]">
                  {CONSTRAINT_TABLE.map((row) => (
                    <tr key={row.modeEn} className="align-top">
                      <td className="py-3 px-4 font-semibold text-[#4E070C]">
                        {lang === 'bn' ? row.modeBn : row.modeEn}
                      </td>
                      <td className="py-3 px-4 text-[#4A2511]">
                        {lang === 'bn' ? row.refBn : row.refEn}
                      </td>
                      <td className="py-3 px-4 text-[#4A2511] font-mono tabular-nums text-xs">
                        {lang === 'bn' ? row.limitsBn : row.limitsEn}
                      </td>
                      <td className="py-3 px-4 text-[#D99000] font-medium">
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
            <h3 className="font-editorial text-xl font-semibold text-[#4E070C]">
              {lang === 'bn'
                ? 'প্রায়শই জিজ্ঞাসিত প্রশ্ন (পদ্ধতি ও সীমাবদ্ধতা)'
                : 'Frequently Asked Questions — Methodology & Limitations'}
            </h3>
            <div className="space-y-2.5">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-[#E2D5CD] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FFF3E8]/75 transition-colors"
                    >
                      <span className="text-sm font-bold text-[#4E070C]">
                        {lang === 'bn' ? item.qBn : item.qEn}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#D22701] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-sm text-[#4A2511] leading-relaxed border-t border-[#E2D5CD]">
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
