import {
  FileText,
  Search,
  Globe,
  Calendar,
  Bell,
  Code,
  Zap,
  Users,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

const features = [
  {
    Icon: Code,
    name: "Latest Blog Posts",
    description: "Discover cutting-edge insights on technology, development, and modern web practices.",
    href: "/blog",
    cta: "Read posts",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800" />
    ),
    className: "",
  },
  {
    Icon: Zap,
    name: "Explore Topics",
    description: "Search through articles on React, Node.js, and cutting-edge technologies.",
    href: "/blog",
    cta: "Explore",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-red-500 to-pink-600" />
    ),
    className: "",
  },
  {
    Icon: Globe,
    name: "Global Insights",
    description: "Learn about web development trends and best practices from around the world.",
    href: "/blog",
    cta: "Learn more",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-green-500 via-teal-500 to-cyan-600" />
    ),
    className: "",
  },
  {
    Icon: BookOpen,
    name: "Regular Updates",
    description: "Stay updated with fresh content published regularly on the latest tech trends.",
    href: "/blog",
    cta: "View schedule",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-500 to-rose-500" />
    ),
    className: "",
  },
  {
    Icon: Sparkles,
    name: "Stay Connected",
    description: "Follow our authors and get notified about new posts and tech insights.",
    href: "/authors",
    cta: "Follow authors",
    background: (
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-blue-500 to-purple-600" />
    ),
    className: "",
  },
];

function BentoDemo() {
  return (
    <div className="space-y-3">
      {/* Top 3 cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {features.slice(0, 3).map((feature) => (
          <BentoCard key={feature.name} {...feature} />
        ))}
      </div>
      
      {/* Bottom 2 cards - centered and smaller */}
      <div className="flex justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full">
          {features.slice(3, 5).map((feature) => (
            <BentoCard key={feature.name} {...feature} />
          ))}
        </div>
      </div>
    </div>
  );
}

export { BentoDemo };