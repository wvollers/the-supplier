import type { CardCost } from '../types/dominion';

interface CostBadgeProps {
  cost?: CardCost;
  size?: 'sm' | 'md';
}

/**
 * Renders authentic Dominion cost icons:
 * - Gold circular Coin badge (no dollar sign!)
 * - Potion flask badge (blue-indigo)
 * - Debt badge (amber-crimson hexagon-style pill)
 */
export function CostBadge({ cost, size = 'md' }: CostBadgeProps) {
  if (!cost) return null;

  const showCoins = cost.coins > 0 || (!cost.potions && !cost.debt);
  const coinSuffix = `${cost.overpay ? '+' : ''}${cost.asterisk ? '*' : ''}`;
  const coinDim = size === 'sm' ? 'h-6 min-w-6 text-xs px-1' : 'h-7 min-w-7 text-sm px-1.5';
  const extraDim = size === 'sm' ? 'h-6 text-[11px] px-1.5' : 'h-7 text-xs px-2';

  return (
    <span
      className="inline-flex items-center gap-1 shrink-0"
      aria-label={`Cost ${cost.coins} Coins${cost.potions ? `, ${cost.potions} Potion` : ''}${cost.debt ? `, ${cost.debt} Debt` : ''}`}
    >
      {showCoins && (
        <span
          title={`${cost.coins}${coinSuffix} ${cost.coins === 1 && !cost.overpay ? 'Coin' : 'Coins'}`}
          className={`${coinDim} inline-flex items-center justify-center rounded-full font-bold leading-none text-[#2c1d03] border border-[#9d6f12] shadow-sm`}
          style={{
            background: 'radial-gradient(circle at 32% 28%, #fff1b5 0%, #efc24c 52%, #c68e1c 100%)',
          }}
        >
          {cost.coins}
          {coinSuffix}
        </span>
      )}
      {cost.potions && cost.potions > 0 && (
        <span
          title={`${cost.potions} Potion`}
          className={`${extraDim} inline-flex items-center justify-center rounded-full font-bold leading-none text-indigo-50 border border-indigo-900 shadow-sm`}
          style={{
            background: 'linear-gradient(145deg, #6366f1 0%, #3730a3 100%)',
          }}
        >
          {cost.potions === 1 ? 'P' : `${cost.potions}P`}
        </span>
      )}
      {cost.debt && cost.debt > 0 && (
        <span
          title={`${cost.debt} Debt`}
          className={`${extraDim} inline-flex items-center justify-center rounded-md font-bold leading-none text-amber-50 border border-[#6e2e16] shadow-sm`}
          style={{
            background: 'linear-gradient(145deg, #c2572a 0%, #873212 100%)',
          }}
        >
          {cost.debt}D
        </span>
      )}
    </span>
  );
}
