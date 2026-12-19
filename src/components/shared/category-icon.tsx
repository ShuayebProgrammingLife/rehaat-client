import {
  Armchair,
  Bike,
  BookOpen,
  CookingPot,
  Shirt,
  Smartphone,
  Tag,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  electronics: Smartphone,
  furniture: Armchair,
  vehicles: Bike,
  books: BookOpen,
  fashion: Shirt,
  "home-appliances": CookingPot,
};

// Renders the icon for a category slug, falling back to a generic tag icon.
export function CategoryIcon({
  slug,
  ...props
}: { slug?: string } & LucideProps) {
  const Icon = ICONS[slug ?? ""] ?? Tag;
  return <Icon {...props} />;
}
