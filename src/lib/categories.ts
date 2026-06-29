import {
  Music,
  GraduationCap,
  Disc3,
  MapPin,
  UtensilsCrossed,
  Dumbbell,
  type LucideIcon,
} from "lucide-react";

export type Category = {
  value: string;
  label: string;
  icon: LucideIcon;
};

/** Categorias usadas em filtros e nos chips da home. */
export const CATEGORIES: Category[] = [
  { value: "show", label: "Shows", icon: Music },
  { value: "universitario", label: "Universitário", icon: GraduationCap },
  { value: "eletronica", label: "Eletrônica", icon: Disc3 },
  { value: "regional", label: "Regional", icon: MapPin },
  { value: "gastronomia", label: "Gastronomia", icon: UtensilsCrossed },
  { value: "esporte", label: "Esporte", icon: Dumbbell },
];

const LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
);

export function categoryLabel(value: string): string {
  return LABELS[value] ?? "Evento";
}
