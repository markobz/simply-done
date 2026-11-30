import React from 'react';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { colors } from '../theme';

function Wrap({ children, size = 28 }: { children: React.ReactNode; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {children}
    </Svg>
  );
}

const stroke = { stroke: colors.ink, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function ScanIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M4 8V6a2 2 0 0 1 2-2h2" {...stroke} />
      <Path d="M16 4h2a2 2 0 0 1 2 2v2" {...stroke} />
      <Path d="M20 16v2a2 2 0 0 1-2 2h-2" {...stroke} />
      <Path d="M8 20H6a2 2 0 0 1-2-2v-2" {...stroke} />
      <Rect x="8.5" y="6.5" width="7" height="11" rx="1.4" {...stroke} />
      <Path d="M10.5 10h3M10.5 13h3" {...stroke} />
    </Wrap>
  );
}

export function PhotosIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Rect x="3.5" y="7" width="12" height="13" rx="2.2" {...stroke} />
      <Path d="M7.5 7V5.4A1.9 1.9 0 0 1 9.4 3.5h9.2A1.9 1.9 0 0 1 20.5 5.4v9.2a1.9 1.9 0 0 1-1.9 1.9H15.5" {...stroke} />
      <Path d="m3.8 16.5 3.4-3.4a1.4 1.4 0 0 1 2 0l4.4 4.4" {...stroke} />
      <Circle cx="8" cy="10.5" r="1.1" fill={colors.ink} stroke="none" />
    </Wrap>
  );
}

export function CreateIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M6 3.5h8.5L19 8v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5a1.5 1.5 0 0 1 1-1.5Z" {...stroke} />
      <Path d="M14 3.5V8h4.5" {...stroke} />
      <Path d="M8.5 12.5h7M8.5 16h4.5" {...stroke} />
    </Wrap>
  );
}

export function SignIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M4 20c2.2-1.4 3.4-4.3 4.6-8.2" {...stroke} />
      <Path d="m14.5 4.6 3.9 1.5-6.6 12.4c-.9 1.6-2.7 2-4.3 1.3l-.9-.4 7.9-14.8Z" {...stroke} />
      <Path d="M13.2 7.2l3.9 1.5" {...stroke} />
    </Wrap>
  );
}

export function LibraryIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h3.6l2 2.3h7.4a2 2 0 0 1 2 2v8.7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" {...stroke} />
      <Path d="M3.5 11h17" {...stroke} />
    </Wrap>
  );
}

export function AiIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M12 3.5c.5 3.6 2.4 5.5 6 6-3.6.5-5.5 2.4-6 6-.5-3.6-2.4-5.5-6-6 3.6-.5 5.5-2.4 6-6Z" {...stroke} />
      <Path d="M18.5 14.5c.25 1.9 1.3 2.9 3 3-1.7.2-2.75 1.2-3 3.1-.25-1.9-1.3-2.9-3-3.1 1.7-.1 2.75-1.1 3-3Z" {...stroke} />
    </Wrap>
  );
}

export function GlobeIcon({ size = 22 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Circle cx="12" cy="12" r="8.5" {...stroke} />
      <Path d="M3.5 12h17M12 3.5c2.3 2.2 3.4 5 3.4 8.5s-1.1 6.3-3.4 8.5c-2.3-2.2-3.4-5-3.4-8.5s1.1-6.3 3.4-8.5Z" {...stroke} />
    </Wrap>
  );
}

export function GearIcon({ size = 22 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Circle cx="12" cy="12" r="3.2" {...stroke} />
      <Path
        d="M12 2.8l1.2 2.6 2.8-.6 1 2.6 2.8.7-.5 2.8 2.2 1.8-2.2 1.8.5 2.8-2.8.7-1 2.6-2.8-.6L12 21.2l-1.2-2.6-2.8.6-1-2.6-2.8-.7.5-2.8L2.5 12l2.2-1.8-.5-2.8 2.8-.7 1-2.6 2.8.6Z"
        {...stroke}
      />
    </Wrap>
  );
}

export function CheckIcon({ size = 26, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <Wrap size={size}>
      <Path d="m5 12.5 4.5 4.5L19 7" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </Wrap>
  );
}

export function TrashIcon({ size = 20 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M4.5 6.5h15M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5M6.5 6.5l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9l.8-12" {...stroke} />
      <Path d="M10 10.5v6M14 10.5v6" {...stroke} />
    </Wrap>
  );
}

export function PencilIcon({ size = 20 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="m14.5 5 4.5 4.5L8.5 20H4v-4.5Z" {...stroke} />
      <Path d="m12.5 7 4.5 4.5" {...stroke} />
    </Wrap>
  );
}

export function ShareIcon({ size = 20 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M12 3.5v11" {...stroke} />
      <Path d="m7.5 8 4.5-4.5L16.5 8" {...stroke} />
      <Path d="M5 13.5v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" {...stroke} />
    </Wrap>
  );
}

export function PlusIcon({ size = 22 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M12 5v14M5 12h14" stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" />
    </Wrap>
  );
}

export function CameraIcon({ size = 28 }: { size?: number }) {
  return (
    <Wrap size={size}>
      <Path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.3-1.8h5.2L15.9 6h1.6A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5Z" {...stroke} />
      <Circle cx="12" cy="13" r="3.4" {...stroke} />
    </Wrap>
  );
}

export function DocIcon({ size = 20, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <Wrap size={size}>
      <Path d="M6.5 3.5h7L18.5 8v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5a1.5 1.5 0 0 1 1-1.5Z" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M13 3.5V8h4.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Wrap>
  );
}

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect width="48" height="48" rx="15" fill={colors.ink} />
      <G>
        <Path d="m14 25 7 7 13-14" stroke={colors.mint} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </G>
    </Svg>
  );
}
