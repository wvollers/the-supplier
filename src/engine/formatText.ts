import { formatCost } from '../data/catalog';
import type { GeneratedKingdom } from '../types/dominion';

/**
 * Formats a generated or saved kingdom into clean, shareable plain text
 * (using authentic Dominion Coin terminology, no dollar signs).
 */
export function formatKingdomAsText(kingdom: GeneratedKingdom, title?: string): string {
  const lines: string[] = [];
  lines.push(title ? `The Supplier — ${title}` : 'The Supplier — Dominion Kingdom');
  lines.push('');

  const sortedCards = [...kingdom.cards].sort((a, b) => {
    const expDiff = a.expansionLabel.localeCompare(b.expansionLabel);
    if (expDiff !== 0) return expDiff;
    return a.name.localeCompare(b.name);
  });

  lines.push('Kingdom Cards:');
  for (const card of sortedCards) {
    const trait = kingdom.traitAssignments.find((t) => t.targetCardId === card.id);
    const obelisk = kingdom.obeliskTargetCardId === card.id ? ' [Obelisk]' : '';
    const traitSuffix = trait ? ` [Trait: ${trait.trait.name}]` : '';
    lines.push(`- ${card.name} (${formatCost(card.cost)} · ${card.expansionLabel})${traitSuffix}${obelisk}`);
  }

  if (kingdom.linkedCards.length > 0) {
    lines.push('');
    lines.push('Extra / Linked Cards:');
    for (const linked of kingdom.linkedCards) {
      lines.push(
        `- ${linked.label}: ${linked.card.name} (${formatCost(linked.card.cost)} · ${linked.card.expansionLabel})`,
      );
    }
  }

  if (kingdom.landscapes.length > 0 || kingdom.ally || kingdom.prophecy) {
    lines.push('');
    lines.push('Landscapes:');
    for (const l of kingdom.landscapes) {
      const costPart = l.cost ? ` · ${formatCost(l.cost)}` : '';
      lines.push(`- [${l.landscapeType}] ${l.name} (${l.expansionLabel}${costPart})`);
    }
    if (kingdom.ally) {
      lines.push(`- [Ally] ${kingdom.ally.name} (${kingdom.ally.expansionLabel})`);
    }
    if (kingdom.prophecy) {
      lines.push(`- [Prophecy] ${kingdom.prophecy.name} (${kingdom.prophecy.expansionLabel})`);
    }
  }

  if (kingdom.druidBoons && kingdom.druidBoons.length > 0) {
    lines.push('');
    lines.push(`Druid Boons: ${kingdom.druidBoons.join(', ')}`);
  }

  lines.push('');
  lines.push(
    `Base Supply: ${kingdom.useColony ? 'Platinum & Colony' : 'Standard (Gold/Province)'} · ${kingdom.useShelters ? 'Shelters' : 'Estates'}`,
  );

  if (kingdom.setupChecklist.length > 0) {
    lines.push('');
    lines.push('Setup Checklist:');
    for (const item of kingdom.setupChecklist) {
      const detail = item.detail ? ` — ${item.detail}` : '';
      lines.push(`- ${item.name}${detail} (${item.sources.join(', ')})`);
    }
  }

  return lines.join('\n');
}
