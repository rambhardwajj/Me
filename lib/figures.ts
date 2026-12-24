/**
 * The headline numbers, each written once. Every badge, tile, case page, receipt and card on /uber reads them from here,
 * and so do the sentences on the main site, so the same fact can never show two values.
 * Source: Ram's résumé, the copy in this folder on 4 Dec 2026, which he named the source of truth for every figure and title.
 */
export const FIG = {
  /** Newral: the business, scaled alongside the Founder */
  mrr: '$0 to $6K',
  mrrFrom: '$0',
  mrrTo: '$6K',
  /** Synappses, a project inside Newral: the cross-functional team Ram led */
  // 12 by Ram's own word (23 Dec 2026); the resume PDF still says 20
  team: '12',
  /** unBothrrd */
  sales: '₹7.2L',
  /** TruCost */
  drivers: '100',
  sold: '₹2.5L',
  /** LeetCase */
  leetUsers: '150',
} as const;
