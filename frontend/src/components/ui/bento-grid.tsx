import { ReactNode } from "react";
import { ArrowRightIcon } from "@radix-ui/react-icons";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const BentoGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("grid gap-4", className)}>
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
}: {
  name: string;
  className: string;
  background: ReactNode;
  Icon: any;
  description: string;
  href: string;
  cta: string;
}) => (
  <div
    key={name}
    className={cn(
      "group relative overflow-hidden rounded-xl h-48 transition-all duration-500 hover:scale-[1.02] cursor-pointer",
      className,
    )}
  >
    {/* Background */}
    <div className="absolute inset-0">
      {background}
    </div>
    
    {/* Glass blur overlay */}
    <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] transition-all duration-300 group-hover:backdrop-blur-[1px]" />
    
    {/* Content */}
    <div className="relative z-10 flex flex-col justify-between h-full p-5">
      {/* Icon */}
      <div className="flex justify-start">
        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-white/25">
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>

      {/* Text Content */}
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-white leading-tight">
          {name}
        </h3>
        <p className="text-white/75 text-xs leading-relaxed line-clamp-2">
          {description}
        </p>
        
        {/* CTA */}
        <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
          <a 
            href={href}
            className="inline-flex items-center text-white/90 hover:text-white text-xs font-medium"
          >
            {cta}
            <ArrowRightIcon className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </div>
  </div>
);

export { BentoCard, BentoGrid };