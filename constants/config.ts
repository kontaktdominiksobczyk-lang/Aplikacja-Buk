/**
 * ⚠️  TYLKO NA POTRZEBY DEVELOPMENTU
 *
 * W produkcji wywołania AI powinny przechodzić przez Twój własny backend
 * (np. Express / Next.js API route), który przechowuje klucz po stronie serwera.
 * Nie commituj tego pliku z prawdziwym kluczem do repozytorium.
 *
 * Jak uzyskać klucz: https://console.anthropic.com
 */
export const ANTHROPIC_API_KEY = 'WKLEJ_TUTAJ_SWÓJ_KLUCZ_API';

/**
 * Model AI do użycia w czacie.
 * claude-haiku-4-5: szybki i ekonomiczny — idealny do czatu mobilnego
 * claude-sonnet-4-6: lepsza jakość, wyższy koszt
 * claude-opus-4-6:  najwyższa jakość, najwyższy koszt
 */
export const AI_MODEL = 'claude-haiku-4-5';

/** Ile ostatnich wiadomości wysyłać do API (kontrola kosztów) */
export const CHAT_CONTEXT_LIMIT = 20;
