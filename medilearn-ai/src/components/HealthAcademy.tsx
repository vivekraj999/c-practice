import React, { useState } from 'react';
import { 
  BookOpen, 
  Volume2, 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  Play, 
  X, 
  Award, 
  Sparkles,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

interface CourseContent {
  title: string;
  hindiTitle: string;
  duration: string;
  analogy: {
    en: string;
    hi: string;
  };
  whatIsIt: {
    en: string;
    hi: string;
    mr: string;
    bn: string;
    ta: string;
  };
  keyTakeaways: {
    en: string[];
    hi: string[];
  };
  myths: {
    myth: string;
    fact: string;
    mythHi: string;
    factHi: string;
  }[];
}

const COURSES_DATABASE: Record<string, CourseContent> = {
  diabetes: {
    title: "Understanding Diabetes (मधुमेह)",
    hindiTitle: "मधुमेह को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine your body's cells as houses, and sugar (glucose) is the fuel waiting to enter. Insulin is the 'golden key' that unlocks the door. In Diabetes, either keys are missing, or the locks are rusted (insulin resistance). Fuel gets trapped outside in the blood stream.",
      hi: "शरीर की कोशिकाओं को एक घर मानिए, और शुगर (ग्लूकोज) घर का ईंधन है। इंसुलिन उस दरवाज़े की 'चाबी' है। मधुमेह (Diabetes) में या तो चाबी खो जाती है, या दरवाज़े का ताला खराब हो जाता है। जिससे ईंधन खून में ही जमा रह जाता है।"
    },
    whatIsIt: {
      en: "Diabetes occurs when blood glucose level is too high. The pancreas blocks sound insulin processing, leading to fatigue, extreme thirst, and damage to eyes or kidney pathways.",
      hi: "मधुमेह तब होता है जब खून में ग्लूकोज का स्तर बढ़ जाता है। जब अग्न्याशय (Pancreas) सही से इंसुलिन नहीं बनाता, तो शरीर को ऊर्जा नहीं मिलती और थकान, प्यास व अंगों को नुकसान पहुंच सकता है।",
      mr: "मधुमेह म्हणजे रक्तातील साखरेचे प्रमाण वाढणे. यामुळे थकवा, अवाजवी तहान लागणे आणि डोळे किंवा मूत्रपिंडाला इजा होण्याची भीती असते.",
      bn: "ডায়াবেটিস ঘটে যখন রক্তে গ্লুকোজের মাত্রা খুব বেশি হয়ে যায়। অগ্ন্যাশয় সঠিক ইনসুলিন তৈরি করতে ব্যর্থ হলে ক্লান্তি, অতিরিক্ত তৃষ্णा ও অঙ্গ ক্ষয় হতে পারে।",
      ta: "நீரிழிவு நோய் என்பது இரத்தத்தின் சர்க்கரை அளவு அதிகரிப்பதாகும். கணையம் இன்சுலினை சரியாக வெளியிடாதபோது உடலின் முக்கிய உறுப்புகள் பாதிக்கப்படலாம்."
    },
    keyTakeaways: {
      en: [
        "Monitor your levels daily to prevent blood vessels from hardening.",
        "Physical movement (walking, stretching) naturally helps cells absorb glucose sans keys.",
        "Include slow complex fibers in meals to prevent immediate sugar rushes."
      ],
      hi: [
        "रक्त वाहिकाओं को नुकसान से बचाने के लिए रोज़ाना शुगर स्तर जांचें।",
        "टहलने या व्यायाम करने से कोशिकाएं बिना चाबी के भी शुगर सोखने लगती हैं।",
        "भोजन में फाइबर युक्त वस्तुएं लें ताकि शुगर का स्तर अचानक न बढ़े।"
      ]
    },
    myths: [
      {
        myth: "Eating too much sugar directly causes Diabetes.",
        fact: "While high sugar harms general lipid metabolism, Type 2 is mostly triggered by low physical activity and key metabolic issues.",
        mythHi: "ज्यादा मीठा खाने से सीधे मधुमेह हो जाता है।",
        factHi: "केवल मीठा खाने से नहीं, बल्कि शारीरिक निष्क्रियता और चयापचय (Metabolism) की खराबी से मधुमेह होता है।"
      }
    ]
  },
  hypertension: {
    title: "Understanding Blood Pressure (उच्च रक्तचाप)",
    hindiTitle: "हाई ब्लड प्रेशर को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine watering plants with a garden hose. If you pinch the nozzle or the pipe scale builds up, water shoots out with high force. In Hypertension, your arteries become stiff or narrowed, forcing the heart to pump dangerously hard to circulate blood.",
      hi: "कल्पना करें कि आप पानी की नली से पौधों को पानी दे रहे हैं। यदि पाइप संकरा हो या उसमें जंग जम जाए, तो पानी तेज़ दबाव से निकलता है। वैसे ही, धमनियों के सिकुड़ने से दिल को खून पंप करने में बहुत ताकत लगानी पड़ती है।"
    },
    whatIsIt: {
      en: "Hypertension (High BP) is a quiet disease that has no visible symptoms but slowly strains blood vessels, creating high stroke risk and renal tissue issues.",
      hi: "उच्च रक्तचाप एक मौन बीमारी है जिसके बाहर कोई लक्षण नहीं दिखते, परंतु यह चुपचाप हमारी धमनियों को थकाती है, जिससे दिल का दौरा या स्ट्रोक होने का खतरा बढ़ जाता है।",
      mr: "उच्च रक्तदाब (High BP) हा एक छुपा आजार आहे. याचे कोणतेही बाह्य लक्षण दिसत नाही परंतु यामुळे हृदयविकाराचा झटका किंवा स्ट्रोक येण्याचा धोका वाढतो.",
      bn: "উচ্চ রক্তচাপ একটি নীরব ঘাতক যার দৃশ্যমান উপসর্গ থাকে না কিন্তু এটি ধমনীকে অবদমিত করে স্ট্রোক বা হার্ট অ্যাটাকের ঝুঁকি বাড়িয়ে তোলে।",
      ta: "இரத்த அழுத்தம் (High BP) ஒரு அமைதியான நோய். எந்தவொரு வெளிப்படையான அறிகுறியும் இல்லாமல், பக்கவாதம் மற்றும் மாரடைப்பு அபாயத்தை இது அதிகரிக்கும்."
    },
    keyTakeaways: {
      en: [
        "Limit sodium to less than 1 level teaspoon per day to reduce vascular pressure.",
        "Consistent daily medication keeps arterial pathways soft and relaxed.",
        "Manage psychological stress through targeted breathing to quickly expand vessels."
      ],
      hi: [
        "नमक का सेवन दिन में 1 छोटा चम्मच से कम करें ताकि नसों का दबाव घटे।",
        "डॉक्टर की सलाह से रोज़ाना दवा लेने से नसें लचीली बनी रहती हैं।",
        "गहरी सांस लेने व तनाव कम करने से नसों को तुरंत आराम मिलता है।"
      ]
    },
    myths: [
      {
        myth: "I will feel a headache or dizziness if my blood pressure is high.",
        fact: "Highly incorrect. High BP is called a 'Silent Killer' because most patients experience zero symptoms until a major medical event.",
        mythHi: "बीपी बढ़ने पर सिरदर्द या सिर चकराने जैसे लक्षण तुरंत दिखते हैं।",
        factHi: "यह बिल्कुल सच नहीं है। इसे 'साइलेंट किलर' कहा जाता है क्योंकि गंभीर स्थिति होने तक कोई लक्षण महसूस नहीं होते।"
      }
    ]
  },
  tuberculosis: {
    title: "Understanding Tuberculosis (टीबी / टीवी)",
    hindiTitle: "टीबी (क्षय रोग) को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine a strong, ancient fortress being breached by a tiny, slow-tunneling mole. Mycobacterium Tuberculosis bacteria act as slow tunnelers in your lungs, creating tiny pockets of inflammation. It spreads when we cough, but it is 100% curable with proper discipline.",
      hi: "एक मज़बूत प्राचीन किले की कल्पना करें जिसमें एक छोटा सा चूहा धीरे-धीरे गड्ढा खोदता है। टीबी का बैक्टीरिया हमारे फेंफड़ों में प्रवेश कर धीरे-धीरे नुकसान पहुँचाता है। पर नियमित दवाई के अनुशासन से इसे पूरी तरह नष्ट किया जा सकता है।"
    },
    whatIsIt: {
      en: "TB (often phonetically spoken as 'TV' in villages) is an infectious bacterial disease affecting primarily the lungs. Characterized by prolonged cough (over 2 weeks), night sweats, weight loss, and severe physical fatigue.",
      hi: "टीबी (ग्रामीण इलाकों में 'टीवी' के नाम से भी विख्यात) एक जीवाणु संक्रमण है जो मुख्यतः फेंफड़ों पर हमला करता है। लगातार 2 सप्ताह से अधिक खांसी, रात में पसीना आना, और वजन घटना इसके मुख्य लक्षण हैं।",
      mr: "टीबी (क्षयरोग) हा जिवाणू संसर्गजन्य आजार आहे जो प्रामुख्याने फुफ्फुसांवर परिणाम करतो. या आजारात खोकला, रात्री घाम येणे आणि वजन कमी होणे अशी लक्षणे दिसतात.",
      bn: "টিবি (যক্ষ্মা রোগ) একটি সংক্রামক রোগ যা ফুসফুসে সংক্রমণ ঘটায়। দুই সপ্তাহের বেশি সময় ধরে কাশি, রাতে ঘাম ঝরা এবং ওজন কমে যাওয়া এর প্রধান লক্ষণ।",
      ta: "காசநோய் (TB) என்பது நுரையீரலை பாதிக்கும் ஒரு தொற்று நோயாகும். 2 வாரங்களுக்கு மேல் நீடிக்கும் இருமல், இரவில் வேர்வை மற்றும் உடல் எடை குறைதல் இதன் முக்கிய அறிகுறிகள்."
    },
    keyTakeaways: {
      en: [
        "A continuous cough lasting more than 2 weeks must be screened immediately at a government health center.",
        "Completing the DOTS treatment cycle is non-negotiable; never leave meds halfway.",
        "Ensure the patient resides in a well-ventilated, sunny room to clear airborne bacteria."
      ],
      hi: [
        "2 सप्ताह से अधिक की निरंतर खांसी होने पर तुरंत नजदीकी सरकारी अस्पताल में मुफ्त जांच कराएं।",
        "टीबी की DOTS दवा का चक्र पूरा करना अनिवार्य है; बीच में कभी भी दवा न छोड़ें।",
        "मरीज़ को हवादार और धूप वाले कमरे में रखें ताकि बैक्टीरिया बाहर निकल जाएं।"
      ]
    },
    myths: [
      {
        myth: "TB is generic respiratory asthma and cannot be cured permanently.",
        fact: "Tuberculosis is 100% curable. DOTS therapy is provided free at all primary government clinics in India.",
        mythHi: "टीबी एक सामान्य दमा है और इसे कभी पूरी तरह ठीक नहीं किया जा सकता।",
        factHi: "टीबी पूरी तरह ठीक होने योग्य बीमारी है। सरकारी अस्पतालों में इसके इलाज और पोषण सहायता (निक्षय पोषण) के तहत पैसे भी मिलते हैं।"
      }
    ]
  },
  heart: {
    title: "Understanding Heart Disease (हृदय रोग)",
    hindiTitle: "दिल की बीमारी को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Think of your heart as a non-stop water pump, and blood vessels as the pipelines. If sludge (cholesterol/plaque) plugs the pipes, the pump experiences straining resistance. If a pipe is completely blocked, the pump shuts down immediately, which is a Heart Attack.",
      hi: "अपने दिल को चोबीसों घंटे चलने वाले पानी के पंप की तरह समझें, और रक्त वाहिकाओं को मुख्य पाइपलाइन की तरह। यदि पाइप में कचरा (कोलेस्ट्रॉल और प्लाक) जमा हो जाए, तो पंप पर दबाव बढ़ जाता है। ब्लॉक होने पर पंप बंद हो जाता है, जिसे हार्ट अटैक कहते हैं।"
    },
    whatIsIt: {
      en: "Heart disease occurs when coronary arteries narrow, decreasing clean blood flow to cardiac muscles. Warning signs include angina chest pressure, left arm pain, heavy breathing, and sudden cold sweat.",
      hi: "दिल की बीमारी तब होती है जब धमनियां पतली हो जाती हैं, जिससे हृदय की मांसपेशियों तक रक्त प्रवाह धीमा हो जाता है। लक्षणों में छाती में भारीपन, बाएं हाथ में दर्द, सांस फूलना और अचानक ठंडा पसीना आना शामिल हैं।",
      mr: "हृदयविकार म्हणजे हृदयाच्या रक्तवाहिन्या अरुंद किंवा कडक होणे ज्याने मुख्य रक्तपुरवठ्यात अडथळा येतो आणि छातीत खूप वेदना होतात.",
      bn: "হৃদরোগ হল হৃৎপিণ্ডের ধমনী ব্লক বা শক্ত হয়ে যাওয়া যার কারণে রক্তের স্বাভাবিক চলাচলে বাধা সৃষ্টি হয় ও ঝুঁকি বাড়ে।",
      ta: "இதய நோய் என்பது இரத்த ஓட்டம் தடையின்றி செல்வதை பாதிக்கும் ஒரு கடுமையான இதய நோயாகும். தீவிர கவனிப்பு தேவை."
    },
    keyTakeaways: {
      en: [
        "Pay attention to warning signs like sudden tightness in the chest, back, jaw, or left arm.",
        "Daily walks help build collateral tiny vessels, acting as bypass routes over time.",
        "Detect early signs with basic ECG profiles, Echocardiograms, and blood Lipid tests."
      ],
      hi: [
        "छाती, पीठ, जबड़े या बाएं हाथ में अचानक शुरू होने वाले भारीपन को अनदेखा न करें।",
        "रोजाना वॉक करने से दिल की नई बारीक नसें खुलती हैं, जो आगे चलकर बाईपास का काम करती हैं।",
        "ECG (ईसीजी), इकोकार्डियोग्राम और लिपिड चेकअप से शुरुआती दौर में ही दिल के खतरे का पता लगाएं।"
      ]
    },
    myths: [
      {
        myth: "Heart attacks only affect older people, so youth don't need checks.",
        fact: "Plaque starts building in teen years. Due to lifestyle stress, heart attacks are now increasingly common in people under 40.",
        mythHi: "हार्ट अटैक केवल बुजुर्गों को होता है, युवाओं को इसकी चिंता करने की ज़रूरत नहीं है।",
        factHi: "धमनियों में रुकावट जवानी से ही शुरू हो सकती है। आज तनाव और खराब खान-पान के कारण 40 से कम उम्र के युवाओं में भी हार्ट अटैक आ रहे हैं।"
      }
    ]
  },
  stroke: {
    title: "Understanding Stroke & FAST (स्ट्रोक / लकवा)",
    hindiTitle: "स्ट्रोक और FAST लक्षण समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine a computer whose power cable is pinched, causing the screen to freeze instantly. A stroke is a 'brain attack' where blood supply to part of the brain is cut off, causing rapid cellular starvation and instant motor blackout.",
      hi: "कल्पना करें कि कंप्यूटर का मुख्य पावर केबल दब गया है और स्क्रीन तुरंत फ्रीज हो गई है। स्ट्रोक भी एक दिमागी अटैक है जहां मस्तिष्क के किसी हिस्से में रक्त प्रवाह रुकने से दिमाग की कोशिकाएं तड़प उठती हैं और लकवा मार जाता है।"
    },
    whatIsIt: {
      en: "A stroke is a medical emergency that blocks oxygen to brain tissues. Using the FAST protocol (Face drooping, Arm weakness, Speech slurring, Time to call) allows immediate rescue within the critical golden hour.",
      hi: "स्ट्रोक एक गंभीर आपातकालीन स्थिति है जो मस्तिष्क के ऊतकों को ऑक्सीजन से वंचित कर देती है। FAST नियम (चेहरे का लटकना, हाथ की कमजोरी, बोलने में हकलाहट, और तुरंत समय बिना गवाएं डॉक्टर के पास भागना) का पालन करें।",
      mr: "स्ट्रोक किंवा पक्षाघात हा मेंदूला होणारा रक्तपुरवठा अचानक खंडित झाल्यामुळे होतो आणि तत्काळ मदत हवी असते.",
      bn: "স্ট্রোক বা পক্ষাঘাত ঘটে যখন মস্তিষ্কে রক্তের সরবরাহ সাময়িকভাবে বন্ধ বা ভীষণ হ্রাস পেয়ে কোষগুলো নিষ্ক্রিয় হতে শুরু করে।",
      ta: "பக்கவாதம் என்பது மூளைக்கு செல்லும் இரத்த ஓட்டம் திடீரென தடைபடுவதால் ஏற்படும் அவசர நிலையாகும். உடனே ஹாஸ்பிடல் செல்லவும்."
    },
    keyTakeaways: {
      en: [
        "Act immediately using FAST if you see a crooked smile, speech slurring, or arm drift.",
        "Avoid giving any solid food or drink to a recovering patient as they cannot swallow safely.",
        "Reduce risk by keeping high blood pressure and LDL cholesterol levels consistently low."
      ],
      hi: [
        "चेहरे का टेढ़ापन, एक हाथ का कमजोर होकर गिरना या हकलाहट होने पर FAST नियम याद रखें और तुरंत एम्बुलेंस बुलाएं।",
        "अटैक आने पर मरीज को मुंह से कोई भी पानी, दवा या खाना बिल्कुल न दें, क्योंकि वे इसे निगल नहीं पाएंगे।",
        "उच्च रक्तचाप और कोलेस्ट्रॉल कम रखकर स्ट्रोक के खतरे को 80% तक टाला जा सकता है।"
      ]
    },
    myths: [
      {
        myth: "A stroke is a simple muscle paralysis that can be rubbed away with massage oils.",
        fact: "Absolutely false. A stroke occurs in the brain, not the muscles. Only immediate clinical clot-busting medicine can reverse it.",
        mythHi: "लकवा केवल मांसपेशियों की कमजोरी है जिसे तेल मालिश से ठीक किया जा सकता है।",
        factHi: "बिल्कुल गलत। स्ट्रोक की जड़ मस्तिष्क में है, मांसपेशियों में नहीं। समय पर अस्पताल पहुंचने और क्लॉट गलाने वाली दवा मिलने से ही मरीज पूरी तरह ठीक हो सकता है।"
      }
    ]
  },
  anemia: {
    title: "Understanding Anemia & Hemoglobin (एनीमिया / खून की कमी)",
    hindiTitle: "एनीमिया (खून की कमी) को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine a convoy of delivery trucks carrying precious oxygen to all cells in your city. Hemoglobin in red blood cells is the flatbed of these trucks. When you have Anemia, there are too few trucks or they have broken flatbeds, leaving tissue cells starving.",
      hi: "कल्पना करें कि ऑक्सीजन ले जाने वाले ट्रकों का एक काफिला पूरे शरीर में दौड़ रहा है। लाल रक्त कोशिकाओं में मौजूद हिमोग्लोबिन इन ट्रकों की बॉडी है। एनीमिया होने पर ट्रकों की संख्या घट जाती है या वे क्षतिग्रस्त हो जाते हैं, जिससे कमजोरी छा जाती है।"
    },
    whatIsIt: {
      en: "Anemia is a widespread hemoglobin deficit where tissues lack adequate oxygenation. Main indicators are constant exhaustion, paper-thin pale nails, icy cold extremities, and severe dizziness in females.",
      hi: "एनीमिया हीमोग्लोबिन की वह कमी है जिससे अंगों तक पर्याप्त ऑक्सीजन नहीं पहुँच पाती। इसके मुख्य लक्षणों में हर वक्त थकान रहना, नाखूनों व आंखों का सफेद (पीला) पड़ना, हाथ-पैर ठंडे रहना और चक्कर आना शामिल हैं।",
      mr: "ॲनिमिया किंवा रक्ताल्पता म्हणजे रक्तातील हिमोग्लोबीनची किंवा लाल रक्तपेशींची मुख्य कमतरता ज्याने शरीर निस्तेज पडते.",
      bn: "রক্তাল্পতা বা অ্যানিমিয়া হল রক্তে হিমোগ্লোবিন বা লোহিত রক্তকণিকার ঘাটতির অবস্থা যাতে শরীর ক্লান্ত ও ফ্যাকাসে হয়।",
      ta: "இரத்த சோகை (Anemia) என்பது இரத்தத்தில் ஹீமோகுளோபின் அளவு குறைவாக காணப்படும் ஒரு நிலையாகும். பலவீனம் தரும்."
    },
    keyTakeaways: {
      en: [
        "Hemoglobin is fueled by dietary iron; include spinach, lentils, dates, and beetroot regularly.",
        "Take Vitamin C (lemon water, amla) alongside iron to drastically boost iron absorption in gut.",
        "Check blood hemoglobin levels easily with a nominal Complete Blood Count (CBC) test."
      ],
      hi: [
        "हीमोग्लोबिन बढ़ाने के लिए आयरन से भरपूर भोजन लें; जैसे पालक, दालें, खजूर, गुड़ और अनार।",
        "आयरन वाले भोजन के साथ विटामिन सी (नींबू, आंवला) लें ताकि शरीर आयरन को अच्छी तरह सोख सके।",
        "सरल CBC (कम्प्लीट ब्लड काउंट) खून जांच करवाकर अपने हीमोग्लोबिन स्तर की सटीक जानकारी रखें।"
      ]
    },
    myths: [
      {
        myth: "Being pale and thin is just natural body structure, not a medical condition.",
        fact: "Chronic paleness, brittle nails, and quick fatigue are classic clinical symptoms of low iron and hemoglobin.",
        mythHi: "चेहरे का पीलापन या शरीर का पतला होना सिर्फ प्राकृतिक बनावट है, कोई बीमारी नहीं।",
        factHi: "चेहरे और आंखों का सफेद पड़ना, कमजोरी लगना एनीमिया के स्पष्ट संकेत हैं। इसे अनदेखा करने से रोग प्रतिरोधक क्षमता घट जाती है।"
      }
    ]
  },
  asthma: {
    title: "Understanding Asthma (दमा / अस्थमा)",
    hindiTitle: "अस्थमा (दमा) को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine breathing through a clear, wide drinking straw. Under an Asthma attack, the straw gets pinched, suffers wall swelling, and is stuffed with thick glue. Air struggles to squeeze through, creating a whistle sound (wheezing).",
      hi: "एक साफ और चौड़े पाइप से सांस लेने की कल्पना करें। अस्थमा (दमा) के दौरे में वह पाइप अचानक अंदरूनी सूजन और गाढ़े बलगम के जमा होने से सिकुड़ जाता है। हवा को बाहर निकलने में भारी मशक्कत करनी पड़ती है, जिससे सीने से सीटी जैसी आवाज़ आती है।"
    },
    whatIsIt: {
      en: "Asthma is a chronic inflammatory disorder of bronchioles airway pathways, triggered by dust, pollen, cold air, or smog. Management centers on regular inhaler use and knowing rapid-acting relief steps.",
      hi: "अस्थमा सांस की नलियों की एक पुरानी सूजन की बीमारी है, जो धूल, परागकण, ठंडी हवा या धुएँ से अचानक भड़क सकती है। इसका मुख्य इलाज नियमित रूप से इनहेलर का प्रयोग करना और इसके सही तरीकों को जानना है।",
      mr: "अस्थमा किंवा दमा म्हणजे फुफ्फुसातील हवेच्या नळ्यांना सूज आल्याने श्वास घेण्यास अडथळा येणे आणि दम लागणे होय.",
      bn: "অ্যাজমা বা হাঁপানি হল ফুসফুসের শ্বাসনালীতে প্রদাহের কারণে শ্বাস কষ্ট হওয়ার দীর্ঘমেয়াদী শ্বাসকষ্টের সমস্যা।",
      ta: "ஆஸ்துமா என்பது நுரையீரலுக்கு செல்லும் சுவாசப்பாதைகளில் ஏற்படும் ஒவ்வாமை மற்றும் சுருக்கம் ஆகும். இன்ஹேலர் அவசியம்."
    },
    keyTakeaways: {
      en: [
        "Identify and avoid individual triggers like smoke, pet dander, or strong chemical sprays.",
        "Inhalers deliver medication directly inside lungs with zero body-wide side effects compared to pills.",
        "Always carry a fast-acting rescue inhaler (bronchodilator) and take high-volume slow spacer breaths."
      ],
      hi: [
        "अपने व्यक्तिगत ट्रिगर्स को पहचानकर उनसे बचें; जैसे धुआं, मिट्टी-धूल, ठंडी चीजें, या पालतू जानवरों के बाल।",
        "इनहेलर की दवा सीधे फेंफड़ों में जाती है, इसलिए गोलियों की तुलना में इसका असर तुरंत होता है और दुष्प्रभाव नगण्य हैं।",
        "आपात स्थिति के लिए हमेशा नीले रंग का रिलीफ इनहेलर पास रखें और सीधी मुद्रा में बैठकर लंबी सांसें लें।"
      ]
    },
    myths: [
      {
        myth: "Inhalers are strongly addictive and representing the final extreme stage of asthma.",
        fact: "Highly false. Inhalers are actually the safest, standard first-line treatment that prevents lungs from permanent airway remodeling.",
        mythHi: "इनहेलर्स की लत लग जाती है और यह गंभीर रूप से बीमार मरीजों का आखिरी सहारा है।",
        factHi: "बिल्कुल गलत। इनहेलर फेफड़ों के लिए सबसे सुरक्षित पहली रक्षा पंक्ति है। यह गोली से हजार गुना बेहतर और नुकसान रहित तरीका है।"
      }
    ]
  },
  pneumonia: {
    title: "Understanding Pneumonia (न्यूमोनिया)",
    hindiTitle: "न्यूमोनिया को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine your lungs as branches loaded with tiny healthy grapes. In Pneumonia, the grapes (alveoli/air sacs) fill up with murky dishwater and waste instead of holding air. Oxygen cannot travel across the dirty fluid, making breathing heavy and rapid.",
      hi: "फेफड़ों को अंगूर के गुच्छों की तरह समझें। अंगूर के दानों (वायु थैलियों) में हवा भरी होती है। न्यूमोनिया होने पर इन दानों में हवा की जगह गंदा पानी और मवाद भर जाता है। ऑक्सीजन खून तक नहीं पहुंच पाती, जिससे छाती में तेज दर्द और तेज बुखार होता है।"
    },
    whatIsIt: {
      en: "Pneumonia is an acute microbial infection filling pulmonary alveoli with inflammatory fluid. Main elements are high fever with shivering chills, a painful deep cough with green/rusty mucus, and painful breathing.",
      hi: "न्यूमोनिया फेफड़ों का एक गंभीर संक्रमण है जो वायु थैलियों को पानी या मवाद से भर देता है। इसके लक्षणों में कंपकंपी के साथ तेज बुखार, बलगम वाली खांसी, और सांस लेते समय छाती में चुभन वाला दर्द शामिल हैं।",
      mr: "न्यूमोनिया हा फुफ्फुसातील हवेच्या पिशव्यांना संसर्ग होऊन त्यामध्ये पू किंवा पाणी साचण्याचा आणि कफ होण्याचा आजार आहे.",
      bn: "নিউমোনিয়া হল ফুসফুসের এক বা উভয় কক্ষের সংক্রমণ যেখানে তরল বা পুঁঁজ জমতে পারে এবং শ্বাস নিতে কষ্ট হয়।",
      ta: "நிமோனியா (Pneumonia) என்பது நுரையீரலில் ஏற்படும் ஒரு தீவிர பாக்டீரியா அல்லது வைரஸ் தொற்று ஆகும். உடனே டாக்டரை பார்க்கவும்."
    },
    keyTakeaways: {
      en: [
        "Pneumonia can be effectively prevented through timely Pneumococcal or Influenza vaccinations.",
        "Keep hands sanitized and cover the mouth when sneezing to block droplet-based viral particles.",
        "Seek urgent medical help if breathing exceeds 30/min, or if fingernails start to show a bluish color."
      ],
      hi: [
        "न्यूमोनिया के खतरों से बचने के लिए समय पर फ्लू और न्यूमोकोकल के टीके (वैक्सीन) अवश्य लगवाएं।",
        "हाथ साफ रखें और खांसते समय मुंह ढकें, ताकि संक्रामक बूंदें हवा में फैलकर दूसरों को बीमार न करें।",
        "यदि मरीज की सांस 30 बार प्रति मिनट से तेज चले, या होंठ व नाखून नीले होने लगें, तो तुरंत डॉक्टर से मिलें।"
      ]
    },
    myths: [
      {
        myth: "Going outside with wet hair or getting caught in brief rain directly gives you Pneumonia.",
        fact: "Pneumonia is strictly caused by bacterial, viral, or fungal infections, not by physical temperature drops alone.",
        mythHi: "गीले बालों में बाहर घूमने या बारिश में भीगने से सीधे न्यूमोनिया हो जाता है।",
        factHi: "तापमान गिरने से जुकाम हो सकता है, लेकिन न्यूमोनिया सिर्फ बैक्टीरिया, वायरस या फंगस के संक्रमण से ही होता है।"
      }
    ]
  },
  kidney: {
    title: "Understanding Kidney Health (गुर्दा स्वास्थ्य)",
    hindiTitle: "किडनी स्वास्थ्य को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Think of your kidneys as dual high-tech water purifiers cleaning the city's household supply. The purifiers constantly filter out waste and excess water while keeping necessary minerals. If filter screens clog up, waste products build up in the body.",
      hi: "अपने गुर्दे (किडनी) को दो हाई-टेक वॉटर प्यूरीफायर की तरह समझें। ये लगातार खून से फालतू कचरा और अतिरिक्त पानी छानकर साफ करते हैं। यदि फिल्टर जाम हो जाए, तो शरीर में जहरीला कचरा जमा होने लगता है।"
    },
    whatIsIt: {
      en: "Kidneys filter blood, remove metabolic wastes (like urea), regulate blood pressure, and maintain fluid levels. Creatinine is a muscle waste filtered by kidneys; high blood creatinine is the critical benchmark indicating kidney filtering speed is declining.",
      hi: "गुर्दे खून साफ करते हैं, कचरा (जैसे यूरिया) बाहर निकालते हैं और ब्लड प्रेशर नियंत्रित करते हैं। क्रिएटिनिन मांसपेशियों का कचरा है जिसे किडनी छानती है; रक्त में बढ़ा हुआ क्रिएटिनिन दर्शाता है कि किडनी की कार्यक्षमता कम हो रही है।",
      mr: "किडनी रक्तातील निरुपयोगी घटक गाळून लघवीवाटे बाहेर टाकण्याचे अत्यंत महत्त्वाचे कार्य करतात.",
      bn: "কিডনি রক্ত ফিল্টার করে বর্জ্য পদার্থ দূর করে এবং উচ্চ ক্রিয়েটিনিন কিডনির দুর্বল কার্যক্ষমতা নির্দেশ করে।",
      ta: "சிறுநீரகங்கள் இரத்தத்தை வடிகட்டி கழிவுகளை வெளியேற்றுகின்றன. கிரியேட்டினின் அளவு சிறுநீரக ஆரோக்கியத்தை குறிக்கும்."
    },
    keyTakeaways: {
      en: [
        "Control chronic high blood pressure and diabetes, as they damage delicate kidney filters over time.",
        "Stay sufficiently hydrated and avoid mindful overuse of self-prescribed painkiller pills.",
        "Monitor kidney health through a routine Urine Albumin test and serum Creatinine blood counts."
      ],
      hi: [
        "ब्लड प्रेशर और शुगर को काबू में रखें, क्योंकि ये किडनी के बारीक फिल्टरों को धीरे-धीरे नुकसान पहुँचाते हैं।",
        "पर्याप्त मात्रा में पानी पिएं और बिना डॉक्टर की सलाह के दर्द निवारक गोलियों (पेनकिलर्स) का अंधाधुंध सेवन न करें।",
        "यूरिन एल्बुमिन जांच और खून में उपस्थित क्रिएटिनिन (Creatinine) टेस्ट से किडनी की सेहत पर नजर रखें।"
      ]
    },
    myths: [
      {
        myth: "Kidney damage always produces severe pain, so alert signs are obvious.",
        fact: "Highly false. Mild to moderate chronic kidney failure rarely produces any pain – it is a silent progressor until advanced stages.",
        mythHi: "किडनी खराब होने पर हमेशा तेज दर्द होता है, इसलिए बीमारी का पता आसानी से चल जाता है।",
        factHi: "बिल्कुल गलत। शुरुआती या मध्यम स्तर के किडनी डैमेज में कोई दर्द नहीं होता है। जब तक लक्षण जैसे शरीर में सूजन या उल्टी आना दिखते हैं, तब तक किडनी काफी खराब हो चुकी होती है।"
      }
    ]
  },
  liver: {
    title: "Understanding Liver Health (लीवर स्वास्थ्य)",
    hindiTitle: "लीवर स्वास्थ्य को समझें",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine a massive central chemical refinery and detox factory for a major harbor. Every single drop of nutrient-rich food and medicine undergoes strict security clearing and sorting inside this liver factory before entering general blood circulation.",
      hi: "लीवर को शरीर की मुख्य केमिकल रिफाइनरी और डिटॉक्स फैक्ट्री समझें। भोजन या दवा की हर एक बूंद को खून में मिलने से पहले इस लीवर फैक्ट्री में कड़ी सुरक्षा जांच और सफाई से गुजरना पड़ता है।"
    },
    whatIsIt: {
      en: "The liver manages nutrients, filters blood toxins, synthesizes vital proteins, and secretes bile fluid for fat breakdown. Fatty liver occurs when excess lipids saturate hepatic cells, causing inflammation, scar tissues, or cirrhosis.",
      hi: "लीवर पोषक तत्वों को संभालता है, रक्त के विषैले पदार्थों को छानता है और पाचन के लिए पित्त (Bile) बनाता है। फैटी लीवर तब होता है जब लीवर की कोशिकाओं में वसा (Fat) अत्यधिक मात्रा में जमा हो जाता है, जिससे सूजन या सिरोसिस का खतरा बढ़ता है।",
      mr: "यकृत (लिव्हर) हे शरीरातील विषारी घटक बाहेर टाकण्याचे आणि पचनक्रिया सुलभ करण्याचे काम करते.",
      bn: "যকৃৎ বা লিভার শরীরের ক্ষতিকারক উপাদান দূর করে ও চর্বি জমার কারণে ফ্যাটি লিভার রোগ সৃষ্টি হতে পারে।",
      ta: "கல்லீரல் உடலில் உள்ள நச்சுக்களை நீக்குகிறது. கொழுப்பு கல்லீரல் (Fatty Liver) என்பது ஆபத்தானது."
    },
    keyTakeaways: {
      en: [
        "Incorporate whole grains, vegetables, and unsaturated fats over simple sugars to burn excess liver fats.",
        "Avoid heavy alcohol intake and self-medicates containing harmful hepatic toxins.",
        "Detect fatty liver indicators through an ultrasound scan or serum AST/ALT Liver Function Tests."
      ],
      hi: [
        "खाने में चोकरयुक्त अनाज और फल-सब्जियां बढ़ाएं, चीनी और ट्रांस फैट कम करने से लीवर की चर्बी तेजी से घटती है।",
        "शराब का सेवन बिल्कुल न करें और बिना डॉक्टरी सलाह के भारी एंटीबायोटिक्स या जड़ी-बूटियों के चूर्ण खाने से बचें।",
        "अल्ट्रासाउंड (Ultrasound) या खून की LFT जांच (AST/ALT एंजाइम्स) करवाकर फैटी लीवर का समय पर पता लगाएं।"
      ]
    },
    myths: [
      {
        myth: "Only heavy alcohol consumers develop fatty liver and hepatic damage.",
        fact: "False. Non-Alcoholic Fatty Liver Disease (NAFLD) is highly common in people with diabetes, obesity, high cholesterol or inactive lifestyles.",
        mythHi: "फैटी लीवर या लीवर की बीमारी केवल शराब पीने वालों को ही होती है।",
        factHi: "गलत। निष्क्रिय जीवनशैली, मोटापा, डायबिटीज और अधिक मीठा खाने से कभी भी शराब न पीने वाले लोगों को भी 'नॉन-अल्कोहलिक फैटी लीवर' (NAFLD) हो सकता है।"
      }
    ]
  },
  lung: {
    title: "Understanding Lung Health & Airway Protection (फेफड़ों का स्वास्थ्य)",
    hindiTitle: "फेफड़े और श्वास स्वास्थ्य",
    duration: "3 Min Lesson",
    analogy: {
      en: "Think of lungs as delicate green forest leaves with millions of micro air balloons filtering the atmosphere. Inhaling toxins is like spraying heavy black tar spray over the leaves, clogging the breathing pores permanently.",
      hi: "फेफड़ों को कोमल हरी पत्तियों की तरह समझें जिनमें हवा छानने वाले लाखों छोटे गुब्बारे होते हैं। टॉक्सिन्स (धुआं) सांस में लेना पत्तियों पर काला तारकोल स्प्रे करने जैसा है, जो सांस छिद्रों को हमेशा के लिए बंद कर देता है।"
    },
    whatIsIt: {
      en: "Lungs handle vital oxygen-carbon dioxide exchange. Smoking risks include persistent cellular damage of bronchial airways, leading to COPD or tumors. Environmental air pollution and PM2.5 can seed deep respiratory inflammations.",
      hi: "फेफड़े शरीर में ऑक्सीजन लेने और कार्बन डाइऑक्साइड बाहर निकालने का काम करते हैं। धूम्रपान सांस की नलियों को बुरी तरह जलाता है जिससे दमा या कैंसर हो सकता है। शहर का वायु प्रदूषण और PM2.5 बारीक कण सांस के जरिए फेफड़ों में सूजन भर देते हैं।",
      mr: "फुफ्फुसे शरीराला ऑक्सिजन पुरवतात. धूम्रपान आणि हवेतील प्रदूषण फुफ्फुसांचे आयुष्य वेगाने कमी करतात.",
      bn: "ফুসফুস কোষে অক্সিজেন যোগায়। ধূমপান এবং বায়ু দূষণ ফুসফুসের ক্ষমতা স্থায়ীভাবে হ্রাস করে দেয়।",
      ta: "நுரையீரல்கள் உடலுக்கு ஆக்ஸிஜனை வழங்குகின்றன. புகைபிடித்தல் மற்றும் காற்று மாசு நுரையீரலை பாதிக்கும் முக்கிய காரணிகள்."
    },
    keyTakeaways: {
      en: [
        "Avoid active smoking and run away from secondary smoke zones to protect delicate bronchiole walls.",
        "Wear fitted protective masks during high smog days and plant clean indoor foliage like snake plants.",
        "Practice deep diaphragmatic breathing daily to elevate lungs vital capacity and oxygenation flow."
      ],
      hi: [
        "बीड़ी-सिगरेट के सीधे धुएँ से दूर रहें और दूसरों के द्वारा छोड़े गए धुएँ (पैसिव स्मोकिंग) के संपर्क में आने से भी बचें।",
        "वायु प्रदूषण वाले दिनों में चेहरे पर मास्क लगाएं और घर के अंदर साफ हवा रखने वाले पौधे (जैसे स्नेक प्लांट) लगाएं।",
        "रोजाना गहरी सांस लेने का प्राणायाम करें जिससे फेफड़ों की कार्यक्षमता (Vital Capacity) और ऑक्सीजन स्तर सुधरता है।"
      ]
    },
    myths: [
      {
        myth: "Hookah, vaping, or herbal smoke is completely safe and filtered by the water container.",
        fact: "Scientific evidence shows hookah and vaping release dense carbon monoxide and carcinogens, often heavier than standard cigarettes.",
        mythHi: "हुक्का, वेपिंग या हर्बल धुआं पूरी तरह से सुरक्षित है क्योंकि पानी इसे साफ कर देता है।",
        factHi: "सरासर गलत। हुक्का और वेप सिगरेट जितने ही या उससे भी अधिक हानिकारक होते हैं। इनमें निकोटीन, कार्बन मोनोऑक्साइड और भारी घातक रसायन होते हैं जो फेफड़ों को सड़ा देते हैं।"
      }
    ]
  },
  vitamin_d: {
    title: "Understanding Vitamin D Deficiency (विटामिन डी की कमी)",
    hindiTitle: "विटामिन डी की कमी",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine building a sturdy concrete home. Even if you have mountains of sand and cement (calcium), it cannot stick together without a proper binder. Vitamin D is that vital binder that instructs your intestines to absorb calcium.",
      hi: "एक मजबूत कंक्रीट का घर बनाने की कल्पना करें। भले ही आपके पास रेत और सीमेंट (कैल्शियम) के पहाड़ हों, लेकिन कंक्रीट मिक्सर के बिना वे काम नहीं करेंगे। विटामिन डी वह मिक्सर है जो शरीर को कैल्शियम सोखने के लिए प्रेरित करता है।"
    },
    whatIsIt: {
      en: "Vitamin D is a pro-hormone critical to bind calcium into bone matrices. Deficiency presents as constant lower back pain, deep bone aches, muscle fatigue, rapid hair fall, and poor immunity. Long-term deficiency makes bones porous and brittle.",
      hi: "विटामिन डी हड्डियों को मजबूत और घनी रखने के लिए कैल्शियम को समाहित करने का काम करता है। इसकी कमी से पीठ दर्द, हड्डियों में चटकन, थकान, बाल झड़ना और बार-बार इन्फेक्शन होना जैसी समस्याएं होती हैं।",
      mr: "व्हिटॅमिन डी मुळे हाडे मजबूत होतात. याच्या कमतरतेमुळे अंगदुखी आणि थकवा जाणवतो.",
      bn: "ভিটামিন ডি হাড়ের স্বাস্থ্যের জন্য অপরিহার্য। এর অভাবে পিঠে ব্যথা, হাড়ের দুর্বলতা ও চুল পড়া বৃদ্ধি পায়।",
      ta: "வைட்டமின் டி (Vitamin D) எலும்புகளின் வலிமைக்கு அவசியமாகும். சூரிய ஒளி இதன் முக்கிய மூலமாகும்."
    },
    keyTakeaways: {
      en: [
        "Expose arms and legs safely to morning sunlight for 15-20 minutes daily without sunscreen overlays.",
        "Add dietary egg yolks, mushrooms exposed to UV light, curd, and milk to your food routine.",
        "Check levels using blood test; if very low, administer cholecalciferol capsules (60k IU) weekly under medical guide."
      ],
      hi: [
        "बिना सनस्क्रीन लगाए रोजाना सुबह की गुनगुनी धूप का 15 से 20 मिनट सीधा संपर्क शरीर पर होने दें।",
        "दूध, दही, पनीर, मशरूम और अंडे की जर्दी को अपने भोजन में प्रमुखता से शामिल करें।",
        "ब्लड टेस्ट (25-Hydroxy Vitamin D) करवाएं; कमी होने पर डॉक्टर की राय से साप्ताहिक सप्लीमेंट्स (60k Capsule) का कोर्स लें।"
      ]
    },
    myths: [
      {
        myth: "Just eating tons of rich dairy and calcium pills will automatically keep your bones indestructible.",
        fact: "Absurd. Without adequate Vitamin D in the body, most of the ingested calcium passes straight out as waste through the colon.",
        mythHi: "ढेर सारा दूध पीने या कैल्शियम की गोलियां खाने से ही पैर और हड्डियां लोहे जैसी मजबूत हो जाएंगी।",
        factHi: "गलत। बिना पर्याप्त विटामिन डी के, शरीर कैल्शियम को अवशोषित ही नहीं कर पाएगा और वह बेकार होकर मल के रास्ते बाहर निकल जाएगा।"
      }
    ]
  },
  vitamin_b12: {
    title: "Understanding Vitamin B12 Deficiency (विटामिन बी12 की कमी)",
    hindiTitle: "विटामिन बी12 की कमी",
    duration: "3 Min Lesson",
    analogy: {
      en: "Imagine busy electric wire cables transferring power instructions from your brain computer to your limbs. Without plastic insulation (myelin sheath), wires short-circuit. Vitamin B12 is the primary factory worker making that vital protective insulation.",
      hi: "आपके दिमाग से अंगों तक संदेश ले जाने वाले बिजली के तारों की कल्पना करें। यदि उन तारों पर प्लास्टिक की इंसुलेशन न हो, तो शॉर्ट सर्किट हो जाएगा। विटामिन बी12 नसों के इसी सुरक्षात्मक इंसुलेशन को बनाता है।"
    },
    whatIsIt: {
      en: "Vitamin B12 is a nutrient essential for red blood cell synthesis and nerve myelin protection. Deficiency triggers burning nerve feet, pins-and-needles numbness, mental memory fog, zero energy, and megaloblastic anemia.",
      hi: "विटामिन बी12 लाल रक्त कोशिकाओं और नसों की 'मायलिन' परत को सुरक्षित रखने के लिए जरूरी है। इसकी कमी से नसों में जलन, हाथ-पैरों में चींटियां चलना (सुन्न होना), याददाश्त कमजोर पड़ना और गंभीर कमजोरी जैसी समस्याएं होती हैं।",
      mr: "व्हिटॅमिन बी१२ रक्ताच्या निर्मितीसाठी आणि मज्जासंस्थेच्या योग्य कार्यासाठी अत्यंत गरजेचे आहे.",
      bn: "ভিটামিন বি১২ স্নায়ু সচল রাখতে ও শক্তি উৎপাদনে সাহায্য করে। নিরামিষভোজীদের মধ্যে এর অভাব বেশি দেখা যায়।",
      ta: "வைட்டமின் பி12 நரம்புகளின் செயல்பாட்டிற்கும் இரத்த உற்பத்திக்கும் இன்றியமையாதது. சைவ உணவுகளில் குறைவு."
    },
    keyTakeaways: {
      en: [
        "Include fermented foods, milk, cheese, curd, and organic yogurt to extract usable Vitamin B12 daily.",
        "Vegetarians are highly prone; check levels and use sublingual sprays or tablets to directly bypass small bowel barriers.",
        "Check your serum B12 blood levels; keep them above 300 pg/mL to sustain optimal cognitive energy."
      ],
      hi: [
        "भोजन में दूध, छाछ, दही, पनीर और किण्वित (खमीर उठे) भोजन को नियमित शामिल करें।",
        "शाकाहारी भोजन में बी12 की कमी होना आम है; डॉक्टर से मिलकर स्प्रे या गोलियों के रूप में सप्लीमेंट लेना शुरू करें।",
        "खून की जांच करवाकर विटामिन बी12 का स्तर 300 pg/mL से ऊपर बनाए रखें ताकि नसों में कभी कमजोरी न आए।"
      ]
    },
    myths: [
      {
        myth: "Eating plain spinach, broccoli, or bananas provides high amounts of Vitamin B12.",
        fact: "Absolute health myth. Plant-based greens contain virtually zero active cobalamin, requiring dairy or supplements to keep levels safe.",
        mythHi: "पालक, केला या सेब खाने से विटामिन बी12 प्रचुर मात्रा में मिल जाता है।",
        factHi: "यह बहुत बड़ा मिथक है। किसी भी शाकाहारी फल, सब्जी या अनाज में प्राकृतिक रूप से एक्टिव विटामिन बी12 नहीं पाया जाता है। इसके लिए दूध से बने उत्पाद ही मुख्य सहारा हैं।"
      }
    ]
  }
};

interface HealthAcademyProps {
  completedLessons: string[];
  onCompleteLesson: (key: string) => void;
}

export function HealthAcademy({ completedLessons, onCompleteLesson }: HealthAcademyProps) {
  const [selectedCourseKey, setSelectedCourseKey] = useState<string>('diabetes');
  const [learningLanguage, setLearningLanguage] = useState<'English' | 'Hindi'>('Hindi');
  const [activeSpeechText, setActiveSpeechText] = useState<string | null>(null);

  const course = COURSES_DATABASE[selectedCourseKey];

  const triggerAudioReadAloud = (voiceLang: 'English' | 'Hindi') => {
    let script = "";
    let speechLang = "hi-IN";

    if (voiceLang === "Hindi") {
      script = `3 मिनट की शिक्षा। विषय है: ${course.hindiTitle}। सरल रूपक: ${course.analogy.hi}। परिभाषा: ${course.whatIsIt.hi}। मुख्य सुझाव: पहली बात, ${course.keyTakeaways.hi[0]}। दूसरी बात, ${course.keyTakeaways.hi[1]}। तीसरी बात, ${course.keyTakeaways.hi[2]}। याद रखें: स्वस्थ जीवन ही असली धन है। धन्यवाद।`;
      speechLang = "hi-IN";
    } else {
      script = `Three minute lesson on ${course.title}. Analogy to understand: ${course.analogy.en} Description: ${course.whatIsIt.en} Core takeaways: First, ${course.keyTakeaways.en[0]} Second, ${course.keyTakeaways.en[1]} Third, ${course.keyTakeaways.en[2]} Thank you for learning with MediLearn. Take care of your health.`;
      speechLang = "en-US";
    }

    setActiveSpeechText(script);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(script);
      utterance.lang = speechLang;
      utterance.rate = 0.9;
      
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => v.lang.startsWith(speechLang.split('-')[0]));
      if (targetVoice) utterance.voice = targetVoice;

      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("Speech Synthesis is not supported in this iframe environment.");
    }
  };

  const cancelSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpeechText(null);
  };

  const handleMarkFinished = (key: string) => {
    onCompleteLesson(key);
    cancelSpeech();
  };

  return (
    <div 
      id="medilearn-health-academy-panel" 
      className="bg-black/55 border border-white/10 rounded-2xl p-5 md:p-6 space-y-6 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header section with course indicators */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-brand-500/15 text-brand-400 p-2.5 rounded-xl border border-brand-500/20">
            <BookOpen className="w-5 h-5 shrink-0 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white uppercase tracking-tight">3-Min Patient Learning Academy</h3>
              <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded font-bold animate-pulse">Educate Yourself</span>
            </div>
            <p className="text-[11px] text-gray-300 font-medium mt-0.5">
              Demystify chronic illnesses with fast localized health lessons, dynamic structural analogies, and spoken audio.
            </p>
          </div>
        </div>

        {/* Learning Settings */}
        <div className="flex items-center bg-black/45 p-1 rounded-xl border border-white/10 shrink-0 self-start sm:self-center">
          <button
            onClick={() => setLearningLanguage('Hindi')}
            className={`px-3 py-1 text-[10px] font-black rounded-lg cursor-pointer transition-all ${
              learningLanguage === 'Hindi'
                ? 'bg-brand-500 text-white'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            हिंदी (Hindi)
          </button>
          <button
            onClick={() => setLearningLanguage('English')}
            className={`px-3 py-1 text-[10px] font-black rounded-lg cursor-pointer transition-all ${
              learningLanguage === 'English'
                ? 'bg-brand-500 text-white'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Course Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
        {Object.keys(COURSES_DATABASE).map((key) => {
          const detail = COURSES_DATABASE[key];
          const isSelected = selectedCourseKey === key;
          const isDone = completedLessons.includes(key);

          return (
            <button
              key={key}
              onClick={() => {
                cancelSpeech();
                setSelectedCourseKey(key);
              }}
              className={`p-3 rounded-xl border text-left cursor-pointer transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected 
                  ? 'border-brand-500/40 bg-brand-500/10 shadow-[0_0_15px_rgba(255,95,31,0.04)] text-white' 
                  : 'border-white/5 bg-black/25 text-gray-300 hover:border-white/10 hover:bg-black/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-black text-brand-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    3 Min micro-course
                  </span>
                  {isDone && (
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-emerald-400 bg-emerald-400/10 border border-emerald-400/25 px-1 py-0.5 rounded">
                      Passed
                    </span>
                  )}
                </div>
                <h4 className="text-xs font-bold leading-snug mt-1.5">
                  {learningLanguage === 'Hindi' ? detail.hindiTitle : detail.title}
                </h4>
              </div>

              <div className="pt-2 flex items-center gap-1 text-[10px] text-gray-400 font-bold">
                <span>Start Study</span>
                <ArrowRight className="w-3 h-3 text-brand-500" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Study Desk Area */}
      <div className="bg-black/35 rounded-2xl border border-white/5 p-5 md:p-6 space-y-4">
        
        {/* Desk top */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div className="space-y-0.5">
            <span className="text-[9px] font-black uppercase text-brand-400 tracking-wider">Active Classroom Module</span>
            <h4 className="text-sm font-black text-white">
              {learningLanguage === 'Hindi' ? course.hindiTitle : course.title}
            </h4>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeSpeechText ? (
              <button
                onClick={cancelSpeech}
                className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 rounded-lg p-2 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <X className="w-4 h-4 text-red-500 animate-spin" />
                Stop Voice Reading
              </button>
            ) : (
              <button
                onClick={() => triggerAudioReadAloud(learningLanguage)}
                className="bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/35 text-brand-300 rounded-lg p-2 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all"
                title="Speak directions in local languages"
              >
                <Volume2 className="w-4 h-4 text-brand-500 animate-bounce" />
                Spoken Aloud ({learningLanguage === 'Hindi' ? 'हिंदी पाठ' : 'Speech'})
              </button>
            )}
          </div>
        </div>

        {/* Audio script speaking banner */}
        {activeSpeechText && (
          <div className="bg-slate-950/80 border border-white/10 p-3 rounded-xl flex items-start gap-2.5 animate-pulse">
            <Volume2 className="w-4.5 h-4.5 text-brand-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-[9px] uppercase font-black text-brand-400 tracking-widest block">Reading Voiceover Transcript...</span>
              <p className="text-[10px] text-gray-300 italic font-mono leading-relaxed truncate">"{activeSpeechText}"</p>
            </div>
          </div>
        )}

        {/* Analogy & description grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 py-2">
          
          {/* Analogy Box */}
          <div className="bg-brand-500/5 hover:bg-brand-500/10 transition-colors border border-brand-500/10 rounded-xl p-4.5 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-brand-400 shrink-0" />
              <h5 className="text-xs font-extrabold text-brand-300 uppercase tracking-tight">The Simplification Analogy</h5>
            </div>
            <p className="text-[11.5px] leading-relaxed text-gray-200 font-medium">
              {learningLanguage === 'Hindi' ? course.analogy.hi : course.analogy.en}
            </p>
          </div>

          {/* Description Block */}
          <div className="bg-white/5 border border-white/5 rounded-xl p-4.5 space-y-2 flex flex-col justify-between">
            <div className="space-y-1.5">
              <h5 className="text-xs font-extrabold text-gray-300 uppercase tracking-tight">In-Depth Summary</h5>
              <p className="text-[11px] leading-relaxed text-gray-200 font-semibold">
                {learningLanguage === 'Hindi' ? course.whatIsIt.hi : course.whatIsIt.en}
              </p>
            </div>

            {/* Quick language toggle view */}
            <div className="pt-2 border-t border-white/5 grid grid-cols-4 gap-1 text-[8.5px] font-mono text-gray-400">
              <span title="Marathi definition info text">मराठी: "{course.whatIsIt.mr.substring(0, 22)}..."</span>
              <span title="Bengali definition info text">বাংলা: "{course.whatIsIt.bn.substring(0, 20)}..."</span>
              <span title="Tamil definition info text">தமிழ்: "{course.whatIsIt.ta.substring(0, 18)}..."</span>
              <span className="text-brand-400 font-bold text-right hover:underline">Micro languages</span>
            </div>
          </div>

        </div>

        {/* Takeaway checkpoints */}
        <div className="space-y-3.5 bg-black/45 p-4.5 rounded-xl border border-white/5">
          <h5 className="text-[10px] uppercase font-black text-white flex items-center gap-1">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            Key takeaways for home compliance
          </h5>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(learningLanguage === 'Hindi' ? course.keyTakeaways.hi : course.keyTakeaways.en).map((text, idx) => (
              <li key={idx} className="bg-black/55 p-3 rounded-lg border border-white/5 text-[10.5px] text-gray-200 leading-relaxed font-semibold">
                <span className="text-brand-400 font-black block text-[9.5px] uppercase mb-1">Point {idx + 1}</span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* Myths vs Facts debunk block */}
        <div className="bg-red-950/15 border border-red-500/10 p-4 rounded-xl space-y-2.5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <h5 className="text-xs font-black text-red-200 uppercase tracking-wider">Mythbuster Corner & Common Errors</h5>
          </div>

          {course.myths.map((item, mIdx) => (
            <div key={mIdx} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10.5px] leading-relaxed">
              <div className="bg-black/45 p-2.5 rounded border border-white/5">
                <strong className="text-red-400 uppercase text-[9px] block">Myth (भ्रम):</strong>
                <span className="text-gray-200 font-semibold italic">
                  "{learningLanguage === 'Hindi' ? item.mythHi : item.myth}"
                </span>
              </div>
              <div className="bg-emerald-950/15 p-2.5 rounded border border-emerald-500/10">
                <strong className="text-emerald-400 uppercase text-[9px] block font-black">Clinical Fact (तथ्य):</strong>
                <span className="text-gray-200 font-bold">
                  {learningLanguage === 'Hindi' ? item.factHi : item.fact}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Check quiz finish controls */}
        <div className="pt-3 border-t border-white/10 flex justify-between items-center flex-wrap gap-4">
          <span className="text-[10px] text-gray-400 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-brand-500" />
            Completed this mini-lessons? Mark as checked to verify compliance credits.
          </span>

          <button
            onClick={() => handleMarkFinished(selectedCourseKey)}
            className={`px-4 py-2 rounded-lg text-xs font-black cursor-pointer shadow-xs transition-all flex items-center gap-1.5 ${
              completedLessons.includes(selectedCourseKey)
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 cursor-default'
                : 'bg-brand-500 hover:bg-brand-600 text-white'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            {completedLessons.includes(selectedCourseKey) ? 'Lesson Cleared' : 'Complete 3-Min Study'}
          </button>
        </div>

      </div>

      {/* Classroom stats and DOTS references */}
      <div className="bg-brand-500/5 p-3 rounded-xl border border-brand-500/10 flex items-center justify-between gap-4 flex-wrap text-[10px] text-gray-300">
        <span className="font-semibold italic"><strong>Compliance Stat:</strong> Patients completing direct education modules before doctor calls report a 40% higher compliance outcome.</span>
        <button className="text-brand-400 font-black hover:underline cursor-pointer">Learn More About DOTS Therapy</button>
      </div>

    </div>
  );
}
