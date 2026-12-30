import { useEffect, useState } from 'react'
import { api, isLocal } from './api.ts'
import { L } from './i18n.ts'

export type AiStatus = { on: false, why: 'local' | 'off' | 'offline' } | { on: true, provider: string, model: string, host: string, local: boolean }
/** null while asking. */
export function useAi(): AiStatus | null {
  const [s, setS] = useState<AiStatus | null>(isLocal() ? { on: false, why: 'local' } : null)
  useEffect(() => { if (!isLocal()) api('/api/ai').then(r => setS(r.on ? r : { on: false, why: 'off' }), () => setS({ on: false, why: 'offline' })) }, [])
  return s
}
export const aiError = (e: unknown) => { const c = (e as { code?: string }).code?.replace(/^ai_/, '') ?? ''; return (({
  not_configured: L('Aucune IA n’est réglée sur ce serveur.', 'No AI is set up on this server.'), key: L('Le service d’IA refuse la clé du serveur.', 'The AI service refuses the server’s key.'), model: L('Le modèle choisi n’existe pas chez ce fournisseur.', 'The chosen model does not exist at this provider.'),
  busy: L('Le service d’IA est débordé. Réessaie dans une minute.', 'The AI service is overloaded. Try again in a minute.'), refused: L('Le service d’IA a refusé cette demande.', 'The AI service declined this request.'), too_long: L('La réponse était trop longue. Décris un peu moins de choses à la fois.', 'The answer was too long. Describe a little less at once.'),
  bad_answer: L('La réponse de l’IA est illisible. Réessaie.', 'The AI’s answer could not be read. Try again.'), rejected: L('Le service d’IA a rejeté la demande : modèle sans images, crédit épuisé ou photo trop lourde.', 'The AI service rejected the request: a model without images, no credit left, or a photo too large.'),
  unreachable: L('Le service d’IA ne répond pas.', 'The AI service does not answer.'), address: L('Cette adresse n’est pas autorisée.', 'This address is not allowed.'), limit: L('Limite du jour atteinte sur ce serveur.', 'Daily limit reached on this server.'), offline: L('Pas de réseau.', 'No network.'),
}) as Record<string, string>)[c] ?? L('Ça n’a pas marché. Réessaie.', 'That did not work. Try again.') }
