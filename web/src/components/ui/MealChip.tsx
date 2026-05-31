import { useTranslation } from 'react-i18next';

interface Props {
  type: string;
  size?: 'sm' | 'md';
}

export default function MealChip({ type }: Props) {
  const { t } = useTranslation();
  return (
    <span style={{
      fontSize: 15, fontWeight: 600,
      letterSpacing: -0.2,
      color: 'var(--ink, var(--text))',
    }}>
      {t(`meals.${type}`)}
    </span>
  );
}
