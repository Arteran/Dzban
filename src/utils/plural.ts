const rules = new Intl.PluralRules('uk');

const SEAM_FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'золотий шов',
  few: 'золоті шви',
  many: 'золотих швів',
};

export const formatSeams = (count: number) =>
  `${count} ${SEAM_FORMS[rules.select(count)] ?? 'золотих швів'}`;
