export interface Quote {
  text: string;
  author?: string;
}

export const quotes: Quote[] = [
  {
    text: 'Każdy dzień bez zakładów to dowód, że jesteś silniejszy niż swój nałóg.',
    author: 'Program wyjścia z nałogu',
  },
  {
    text: 'Bukmacher nigdy nie traci. Ale Ty możesz wygrać – przestając grać.',
    author: 'Prawda o hazardzie',
  },
  {
    text: 'Wolność finansowa zaczyna się wtedy, gdy przestajesz wierzyć w "pewniaki".',
  },
  {
    text: 'Dziś nie gram. Tylko tyle. Jutro też mogę wybrać.',
    author: 'Filozofia jednego dnia',
  },
  {
    text: 'Siła nie polega na tym, żeby nigdy nie czuć pokusy – ale żeby jej nie ulec.',
    author: 'Anonimowi Hazardziści',
  },
  {
    text: 'Pieniądze zachowane to pieniądze zarobione.',
  },
  {
    text: 'Każda pokusa, której oprzesz się dziś, jutro będzie słabsza.',
  },
  {
    text: 'Nie musisz grać, żeby poczuć dreszcz emocji. Życie pełne jest lepszych możliwości.',
  },
  {
    text: 'Wychodzenie z nałogu to maraton, nie sprint. Liczy się każdy krok.',
  },
  {
    text: 'Twój mózg może się zmienić. Neuroplastyczność oznacza, że masz szansę na nowy start.',
    author: 'Nauka o uzależnieniu',
  },
  {
    text: 'Zakłady obiecują emocje – ale prawdziwa radość jest gdzie indziej.',
  },
  {
    text: 'Każda złotówka zaoszczędzona to cegiełka Twojej nowej przyszłości.',
  },
  {
    text: 'Nie ma „ostatniego zakładu". Jest tylko decyzja, żeby nie stawiać następnego.',
  },
  {
    text: 'Zdrowie, rodzina, spokój – żaden zakład nie jest tego wart.',
  },
  {
    text: 'Odwaga to nie brak strachu. To działanie mimo niego.',
    author: 'Mark Twain',
  },
];

export function getDailyQuote(): Quote {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return quotes[dayOfYear % quotes.length];
}
