export type TipCategory = 'psychologia' | 'finanse' | 'praktyczne' | 'zdrowie';

export interface Tip {
  id: string;
  category: TipCategory;
  title: string;
  content: string;
  emoji: string;
}

export const tips: Tip[] = [
  // Psychologia
  {
    id: 'psy-1',
    category: 'psychologia',
    emoji: '🧠',
    title: 'Mózg hazardzisty',
    content:
      'Uzależnienie od hazardu aktywuje te same obszary mózgu co uzależnienie od narkotyków. Wydzielana dopamina tworzy silne skojarzenia, które trudno złamać. To nie kwestia silnej woli – to choroba, którą można skutecznie leczyć.',
  },
  {
    id: 'psy-2',
    category: 'psychologia',
    emoji: '🪤',
    title: 'Pułapka odrabiania strat',
    content:
      'Efekt "gry za pieniądze" – chęć odrobienia strat – jest jednym z najpotężniejszych mechanizmów nałogu. Im więcej tracisz, tym silniejsza pokusa powrotu. Bukmacherzy doskonale o tym wiedzą i na tym zarabiają.',
  },
  {
    id: 'psy-3',
    category: 'psychologia',
    emoji: '🎭',
    title: 'Złudzenie kontroli',
    content:
      'Mózg zapamiętuje wygrane jako zasługę własnych umiejętności, a przegrane jako pecha. To złudzenie kontroli – jeden z głównych mechanizmów uzależnienia. W rzeczywistości wyniki są losowe.',
  },
  {
    id: 'psy-4',
    category: 'psychologia',
    emoji: '⚡',
    title: 'Kiedy jesteś najbardziej podatny (HALT)',
    content:
      'Głód hazardowy jest najsilniejszy gdy jesteś: Głodny (Hungry), Zły (Angry), Samotny (Lonely) lub Zmęczony (Tired). Zapamiętaj skrót HALT – to sygnał, żeby zadbać o siebie, nie żeby grać.',
  },
  {
    id: 'psy-5',
    category: 'psychologia',
    emoji: '🌊',
    title: 'Fala pokusy mija',
    content:
      'Intensywna pokusa zazwyczaj trwa 15-30 minut. Jak fala – narasta, osiąga szczyt i opada. Nie musisz jej powstrzymywać – wystarczy, że przez ten czas nie zagrasz. Każda przetrwana fala osłabia następną.',
  },

  // Finanse
  {
    id: 'fin-1',
    category: 'finanse',
    emoji: '📊',
    title: 'Jak bukmacher zawsze wygrywa',
    content:
      'Każdy rynek bukmacherski ma wbudowany margines zysku (około 5-10%). Oznacza to, że w długim terminie statystycznie stracisz 5-10 groszy z każdej postawionej złotówki. To matematyczna pewność, nie pech.',
  },
  {
    id: 'fin-2',
    category: 'finanse',
    emoji: '💸',
    title: 'Prawdziwy koszt zakładów',
    content:
      'Koszt zakładów to nie tylko stracone pieniądze. To też: czas spędzony na analizach, stres i lęk, pogorszone relacje, zaniedbana praca lub nauka. Policz to wszystko – kwota jest znacznie wyższa niż myślisz.',
  },
  {
    id: 'fin-3',
    category: 'finanse',
    emoji: '📈',
    title: 'Procent składany działa na Twoją korzyść',
    content:
      'Gdybyś odkładał 500 zł miesięcznie zamiast stawiać zakłady, po 10 latach przy 6% stopie zwrotu miałbyś około 82 000 zł. Zakłady spalają kapitał – oszczędzanie go buduje.',
  },
  {
    id: 'fin-4',
    category: 'finanse',
    emoji: '🏦',
    title: 'Odbudowa finansów krok po kroku',
    content:
      'Zacznij od podstaw: zapisz wszystkie długi hazardowe, ustal minimum do spłaty miesięcznie, otwórz osobne konto na oszczędności. Małe, regularne kroki odbudują stabilność finansową szybciej niż myślisz.',
  },
  {
    id: 'fin-5',
    category: 'finanse',
    emoji: '🎯',
    title: 'Postaw cel finansowy',
    content:
      'Konkretny cel finansowy ("chcę pojechać na wakacje za 3000 zł") jest skuteczniejszy niż abstrakcyjne "chcę oszczędzać". Wizualizuj co kupisz lub osiągniesz za pieniądze zaoszczędzone na zakładach.',
  },

  // Praktyczne
  {
    id: 'pra-1',
    category: 'praktyczne',
    emoji: '🚫',
    title: 'Zablokuj dostęp do pokus',
    content:
      'Zainstaluj aplikacje blokujące (np. BlockSite, Freedom) i dodaj serwisy bukmacherskie do listy blokad. Skontaktuj się z bukmacherami żeby zamknąć konta. Usuwanie barier dojścia zmniejsza ryzyko nawrotu o 60%.',
  },
  {
    id: 'pra-2',
    category: 'praktyczne',
    emoji: '📞',
    title: 'Telefon zaufania działa 24/7',
    content:
      'W kryzysie zadzwoń na Telefon Zaufania dla Dorosłych: 116 123 (bezpłatny, całą dobę). Specjaliści ds. uzależnień pomogą Ci przez trudną chwilę. Jeden telefon może zapobiec nawrotowi.',
  },
  {
    id: 'pra-3',
    category: 'praktyczne',
    emoji: '👥',
    title: 'Anonimowi Hazardziści',
    content:
      'Anonimowi Hazardziści (AH) mają grupy wsparcia w całej Polsce. Spotkania są bezpłatne i anonimowe. Badania pokazują, że regularne uczestnictwo w grupie wsparcia podwaja szanse na trwałą abstynencję.',
  },
  {
    id: 'pra-4',
    category: 'praktyczne',
    emoji: '💳',
    title: 'Kontrola nad pieniędzmi',
    content:
      'Ogranicz dostęp do gotówki i kart kredytowych. Poproś bliską osobę o tymczasowe zarządzanie finansami lub ustaw limity przelewów w banku. Zmniejszenie dostępności pieniędzy na grę jest jednym z najskuteczniejszych narzędzi.',
  },
  {
    id: 'pra-5',
    category: 'praktyczne',
    emoji: '📅',
    title: 'Planuj godziny wysokiego ryzyka',
    content:
      'Zidentyfikuj pory dnia i sytuacje, w których najczęściej grałeś (np. weekend, mecze, nudne wieczory). Zaplanuj na te godziny konkretne aktywności – spotkania, sport, hobby. Wypełniona chwila to chwila bez pokusy.',
  },

  // Zdrowie
  {
    id: 'zdro-1',
    category: 'zdrowie',
    emoji: '🏃',
    title: 'Ruch produkuje naturalną dopaminę',
    content:
      '30 minut intensywnego ćwiczenia wydziela tyle samo dopaminy co wygrana w zakładach – ale bez skutków ubocznych. Regularna aktywność fizyczna jest jedną z najskuteczniejszych metod redukcji głodu hazardowego.',
  },
  {
    id: 'zdro-2',
    category: 'zdrowie',
    emoji: '😴',
    title: 'Sen to reset emocji',
    content:
      '7-8 godzin dobrego snu zmniejsza impulsywność i wzmacnia kontrolę nad decyzjami. Niedobór snu to jeden z głównych czynników ryzyka nawrotu. Zadbaj o regularny rytm snu – kładzenie się i wstawanie o tej samej porze.',
  },
  {
    id: 'zdro-3',
    category: 'zdrowie',
    emoji: '🧘',
    title: 'Medytacja zmienia mózg',
    content:
      'Regularna medytacja mindfulness (nawet 10 minut dziennie) po 8 tygodniach mierzalnie zmienia strukturę mózgu – wzmacnia kontrolę impulsów i zmniejsza reaktywność na stres. Spróbuj aplikacji Headspace lub Calm.',
  },
  {
    id: 'zdro-4',
    category: 'zdrowie',
    emoji: '🤝',
    title: 'Mów o tym bliskim',
    content:
      'Wstydzenie się uzależnienia trzyma je przy życiu. Rozmowa z zaufaną osobą – partnerem, rodzicem, przyjacielem – zmniejsza poczucie izolacji i buduje system wsparcia. Nie musisz przez to przechodzić sam.',
  },
  {
    id: 'zdro-5',
    category: 'zdrowie',
    emoji: '🌿',
    title: 'Stres a hazard',
    content:
      'Wiele osób gra, żeby uciec od stresu. Ale zakłady go tylko pogłębiają. Znajdź zdrowy zawór: ćwiczenia, rozmowy, kreatywne hobby. Techniki redukcji stresu (oddech, ruch, natura) działają szybciej niż myślisz.',
  },
];

export function getDailyTip(): Tip {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return tips[dayOfYear % tips.length];
}

export const categoryLabels: Record<TipCategory, string> = {
  psychologia: 'Psychologia',
  finanse: 'Finanse',
  praktyczne: 'Praktyczne',
  zdrowie: 'Zdrowie',
};

export const categoryColors: Record<TipCategory, { bg: string; text: string }> = {
  psychologia: { bg: '#EDE9FE', text: '#7C3AED' },
  finanse: { bg: '#D1FAE5', text: '#059669' },
  praktyczne: { bg: '#DBEAFE', text: '#1D4ED8' },
  zdrowie: { bg: '#FEF3C7', text: '#D97706' },
};
