export type Lang = "en" | "fr" | "ht";
export type Level = "debutan" | "entèmedyè" | "avanse";

export interface ReadingText {
  title: string;
  text: string;
}

export const LANGS: { value: Lang; label: string; hint: string }[] = [
  { value: "en", label: "Anglè", hint: "English" },
  { value: "fr", label: "Fransè", hint: "Français" },
  { value: "ht", label: "Kreyòl", hint: "Kreyòl ayisyen" },
];

export const LEVELS: { value: Level; label: string; hint: string }[] = [
  { value: "debutan", label: "Debutan", hint: "M ap kòmanse" },
  { value: "entèmedyè", label: "Entèmedyè", hint: "M konprann kèk bagay" },
  { value: "avanse", label: "Avanse", hint: "M pale deja" },
];

export const tutorNames: Record<Lang, string> = {
  en: "Teacher Lila",
  fr: "Professeure Lila",
  ht: "Pwofesè Lila",
};

export const langLabels: Record<Lang, string> = {
  en: "anglè",
  fr: "fransè",
  ht: "kreyòl",
};

export const recogLangMap: Record<Lang, string> = {
  en: "en-US",
  fr: "fr-FR",
  ht: "fr-FR",
};

export const ttsLangMap: Record<Lang, string> = {
  en: "en-US",
  fr: "fr-FR",
  ht: "fr-FR",
};

export const greetings: Record<Lang, string> = {
  en: "Hi! I'm here to help you practice English. Tell me a little about your day — don't worry about mistakes, that's how we learn.",
  fr: "Salut ! Je suis là pour t'aider à pratiquer le français. Raconte-moi un peu ta journée — ne t'en fais pas pour les fautes, c'est comme ça qu'on apprend.",
  ht: "Bonjou! Mwen la pou ede w pratike kreyòl ou. Rakonte m yon ti bagay sou jounen w — pa enkyete w pou erè, se konsa nou aprann.",
};

export function speechRate(level: Level | null): number {
  if (level === "debutan") return 0.55;
  if (level === "entèmedyè") return 0.78;
  if (level === "avanse") return 1;
  return 0.8;
}

export function speechPause(level: Level | null): number {
  if (level === "debutan") return 550;
  if (level === "entèmedyè") return 220;
  return 80;
}

export const texts: Record<Lang, Record<Level, ReadingText[]>> = {
  en: {
    debutan: [
      {
        title: "My family",
        text: "My name is Marie. I live in Port au Prince. I like to read books and drink coffee in the morning. My family is very important to me.",
      },
      {
        title: "My daily routine",
        text: "Every morning I drink coffee and eat bread. I walk to work because I do not have a car. In the evening, I study English with my phone.",
      },
      {
        title: "At the market",
        text: "On Saturday I go to the market with my sister. We buy rice, beans, mangoes and fresh fish. The market is loud but I like the colors.",
      },
    ],
    "entèmedyè": [
      {
        title: "Learning a language",
        text: "Learning a new language takes patience and daily practice. Every mistake you make is a step closer to fluency. I try to speak English every day, even if it feels difficult at first.",
      },
      {
        title: "Traveling in Haiti",
        text: "Haiti has a rich history full of courage and culture. When I travel around the country, I meet people who work hard every single day to build a better future.",
      },
      {
        title: "A job interview",
        text: "Good morning, thank you for meeting me today. I have three years of experience in customer service, and I enjoy solving problems for people who need help.",
      },
    ],
    avanse: [
      {
        title: "Haitian resilience",
        text: "Despite the challenges we face, resilience defines the Haitian spirit. Communities continue to rebuild, innovate, and support one another through unwavering solidarity and hope for a brighter future.",
      },
      {
        title: "Economic development",
        text: "Economic development in Haiti depends heavily on education, infrastructure, and access to capital. Entrepreneurs who understand these challenges are best positioned to create lasting, sustainable impact within their communities.",
      },
      {
        title: "Technology and education",
        text: "Affordable mobile technology has quietly transformed how young people learn languages, allowing thousands of students to practice speaking daily without ever entering a traditional classroom.",
      },
    ],
  },
  fr: {
    debutan: [
      {
        title: "Ma famille",
        text: "Je m'appelle Pierre. J'habite à Cap Haïtien. J'aime manger du riz et des haricots avec ma famille. Le dimanche, nous allons à l'église ensemble.",
      },
      {
        title: "Ma routine quotidienne",
        text: "Chaque matin, je bois du café et je mange du pain. Je marche pour aller au travail parce que je n'ai pas de voiture. Le soir, j'étudie le français avec mon téléphone.",
      },
      {
        title: "Au marché",
        text: "Le samedi, je vais au marché avec ma sœur. Nous achetons du riz, des haricots, des mangues et du poisson frais. Le marché est bruyant mais j'aime les couleurs.",
      },
    ],
    "entèmedyè": [
      {
        title: "Apprendre une langue",
        text: "Apprendre une nouvelle langue demande de la patience et de la pratique quotidienne. Chaque erreur que vous faites est un pas de plus vers la fluidité.",
      },
      {
        title: "Voyager en Haïti",
        text: "Haïti a une histoire riche pleine de courage et de culture. Quand je voyage dans le pays, je rencontre des gens qui travaillent dur chaque jour pour construire un avenir meilleur.",
      },
      {
        title: "Un entretien d'embauche",
        text: "Bonjour, merci de me recevoir aujourd'hui. J'ai trois ans d'expérience dans le service à la clientèle et j'aime résoudre les problèmes des personnes qui ont besoin d'aide.",
      },
    ],
    avanse: [
      {
        title: "La résilience haïtienne",
        text: "Malgré les défis auxquels notre pays fait face, la résilience définit l'esprit haïtien. Les communautés continuent de se reconstruire, d'innover et de se soutenir mutuellement avec une solidarité sans faille.",
      },
      {
        title: "Développement économique",
        text: "Le développement économique en Haïti dépend fortement de l'éducation, des infrastructures et de l'accès au capital. Les entrepreneurs qui comprennent ces défis sont les mieux placés pour créer un impact durable dans leurs communautés.",
      },
      {
        title: "Technologie et éducation",
        text: "La téléphonie mobile abordable a discrètement transformé la manière dont les jeunes apprennent les langues, permettant à des milliers d'étudiants de pratiquer l'oral chaque jour sans jamais entrer dans une salle de classe.",
      },
    ],
  },
  ht: {
    debutan: [
      {
        title: "Fanmi mwen",
        text: "Mwen rele Jan. Mwen abite Pòtoprens. Mwen renmen manje diri ak pwa ansanm ak fanmi mwen. Dimanch, nou konn ale legliz ansanm.",
      },
      {
        title: "Woutin mwen chak jou",
        text: "Chak maten mwen bwè kafe epi mwen manje pen. Mwen mache pou m ale nan travay paske mwen pa gen machin. Nan aswè, mwen etidye lang angle avèk telefòn mwen.",
      },
      {
        title: "Nan mache a",
        text: "Chak samdi mwen ale nan mache a ak sè mwen. Nou achte diri, pwa, mango ak pwason fre. Mache a fè anpil bri men mwen renmen koulè yo.",
      },
    ],
    "entèmedyè": [
      {
        title: "Aprann yon lang",
        text: "Aprann yon lang nouvo mande pasyans ak pratik chak jou. Chak erè ou fè se yon pa ki mennen w pi pre pale byen.",
      },
      {
        title: "Vwayaje an Ayiti",
        text: "Ayiti gen yon istwa rich ki plen ak kouraj ak kilti. Lè m vwayaje nan peyi a, mwen rankontre moun ki travay di chak jou pou bati yon lavni pi bon.",
      },
      {
        title: "Yon antrevi travay",
        text: "Bonjou, mèsi pou tan ou jodi a. Mwen gen twa lane eksperyans nan sèvis kliyantèl, epi mwen renmen jwenn solisyon pou moun ki bezwen èd.",
      },
    ],
    avanse: [
      {
        title: "Rezistans ayisyen an",
        text: "Malgre defi peyi a ap fè fas, rezistans se yon karaktè ki defini lespri ayisyen an. Kominote yo kontinye rebati, inove, epi sipòte youn lòt ak solidarite san fay.",
      },
      {
        title: "Devlopman ekonomik",
        text: "Devlopman ekonomik an Ayiti depann anpil sou edikasyon, enfrastrikti, ak aksè nan kapital. Antreprenè ki konprann defi sa yo pi byen pozisyone pou kreye yon enpak dirab nan kominote yo.",
      },
      {
        title: "Teknoloji ak edikasyon",
        text: "Telefòn mobil ki pa twò chè chanje fason jèn yo aprann lang, sa ki pèmèt plizyè milye elèv pratike pale chak jou san yo pa janm antre nan yon sal klas tradisyonèl.",
      },
    ],
  },
};

export function getTexts(lang: Lang | null, level: Level | null): ReadingText[] {
  if (!lang || !level) return [];
  return texts[lang][level] ?? [];
}
