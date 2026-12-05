'use client';
import { AtSign, Building2, Clock, MapPin, MessageCircle } from 'lucide-react';
import { useStudio, type HotelKit } from '@/store/studio';
import { inputCls } from './ui';

export const KIT_FIELDS: { key: keyof HotelKit; label: string; placeholder: string; icon: typeof MapPin }[] = [
  { key: 'address', label: 'Dirección', placeholder: 'Ej.: Av. Siempre Viva 1234, Yerba Buena', icon: MapPin },
  { key: 'whatsapp', label: 'WhatsApp', placeholder: 'Ej.: +54 9 381 000-0000', icon: MessageCircle },
  { key: 'instagram', label: 'Instagram', placeholder: 'Ej.: @hotelgea', icon: AtSign },
  { key: 'hours', label: 'Horarios', placeholder: 'Ej.: Abierto 24 hs · 365 días', icon: Clock },
];

/** Configuración: datos fijos del hotel (se guardan en el dispositivo y en el respaldo JSON). */
export function HotelKitSettings() {
  const kit = useStudio((s) => s.kit);
  const setKit = useStudio((s) => s.setKit);
  return (
    <div className="mb-5 border-b border-white/10 pb-5">
      <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
        <Building2 className="h-4 w-4 text-neon" /> Datos fijos de Hotel GEA
      </h3>
      <p className="mb-3 text-[12px] leading-snug text-white/55">Opcionales. Aparecen como botones de inserción rápida al editar cualquier texto o banner.</p>
      <div className="space-y-2">
        {KIT_FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] text-white/60">
              <f.icon className="h-3.5 w-3.5" /> {f.label}
            </span>
            <input className={inputCls} value={kit[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => setKit({ ...kit, [f.key]: e.target.value })} />
          </label>
        ))}
      </div>
    </div>
  );
}

/** Chips para insertar un dato fijo en el campo (agrega en una línea nueva si ya hay texto). */
export function KitChips({ value, onInsert }: { value: string; onInsert: (v: string) => void }) {
  const kit = useStudio((s) => s.kit);
  const fields = KIT_FIELDS.filter((f) => kit[f.key]?.trim());
  if (!fields.length) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {fields.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => onInsert(value.trim() ? `${value.replace(/\s+$/, '')}\n${kit[f.key]!.trim()}` : kit[f.key]!.trim())}
          title={`Insertar ${f.label.toLowerCase()}: ${kit[f.key]}`}
          className="flex items-center gap-1 rounded-full bg-white/[0.05] px-2 py-1 text-[10.5px] font-semibold text-white/70 ring-1 ring-white/10 hover:bg-neon/15 hover:text-white"
        >
          <f.icon className="h-3 w-3" /> {f.label}
        </button>
      ))}
    </div>
  );
}
