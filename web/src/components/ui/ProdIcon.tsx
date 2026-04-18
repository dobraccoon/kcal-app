// Colored initial square for product/dish entries
const COLORS = ['#A8D5A2', '#A2C8D5', '#D5A2A2', '#D5C8A2', '#C8A2D5', '#A2D5C8'];

function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xfffffff;
  return COLORS[h % COLORS.length];
}

interface Props {
  name: string;
  size?: number;
  dish?: boolean;
}

export default function ProdIcon({ name, size = 36, dish }: Props) {
  const bg = dish ? '#C8A2D5' : colorFor(name);
  const initial = (name || '?').slice(0, 1).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: 10,
      background: bg, color: 'rgba(0,0,0,0.55)',
      fontSize: size * 0.4, fontWeight: 700,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {initial}
    </div>
  );
}
