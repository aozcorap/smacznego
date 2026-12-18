// Adresse der Supabase-Funktion `ig-post`, die Instagram-Beiträge ausliest.
// Leer = Funktion aus, dann bleibt nur das Einfügen von Hand.
export const IG_FUNCTION_URL = process.env.EXPO_PUBLIC_IG_FUNCTION_URL ?? 'https://oyvsbuynoyhawtzrutbs.supabase.co/functions/v1/ig-post';
