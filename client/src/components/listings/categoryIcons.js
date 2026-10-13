import {
  Zap, Leaf, Hammer, Truck, GraduationCap, Sparkles, Wrench, Settings, Laptop, BriefcaseBusiness,
  HardHat, PartyPopper, Speaker, Package,
} from 'lucide-react'

// Icon je Kategorie – für Bild-Platzhalter und Kategorie-Hinweise
const ICONS = {
  service: {
    elektrik: Zap, gartenarbeit: Leaf, schreiner: Hammer, umzug: Truck, nachhilfe: GraduationCap,
    reinigung: Sparkles, montage: Wrench, reparatur: Settings, it: Laptop, sonstige: BriefcaseBusiness,
  },
  rental: {
    werkzeug: Hammer, garten: Leaf, bau: HardHat, fahrzeuge: Truck, reinigung: Sparkles,
    fest: PartyPopper, elektronik: Speaker, sonstiges: Package,
  },
}

export function getCategoryIcon(type, category) {
  return ICONS[type]?.[category] || (type === 'service' ? BriefcaseBusiness : Package)
}
