/** Traduce un errore di Supabase o di rete in un messaggio in italiano. */
export function describeError(error: unknown): string {
  const message =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : String(error)
  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status: unknown }).status)
      : undefined

  if (/codice invito non valido/i.test(message)) return 'Codice invito non valido.'
  if (/anonymous sign-ins are disabled/i.test(message)) {
    return 'L’ingresso con il codice non è ancora attivo: va abilitato su Supabase (accessi anonimi).'
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'Connessione assente o server non raggiungibile.'
  }
  if (status === 429 || /rate limit|too many/i.test(message)) {
    return 'Raggiunto il limite di email di accesso gratuite: riprova più tardi. Intanto puoi giocare tranquillamente, la memoria delle carte resta su questo dispositivo.'
  }
  if (/expired|otp_expired/i.test(message)) return 'Il link è scaduto o è già stato usato: richiedine uno nuovo.'
  if (/invalid.*email|email.*invalid/i.test(message)) return 'Indirizzo email non valido.'
  if (/code verifier/i.test(message)) {
    return 'Apri il link sullo stesso dispositivo e browser da cui l’hai richiesto.'
  }
  return `Qualcosa è andato storto (${message}).`
}
