import * as React from "react";
import { HorizonLamp } from "@/features/shared/components/horizon-lamp";
import { cn } from "@/features/shared/lib/utils";

function MoonGuaranteeRoot({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <HorizonLamp
      data-slot="moon-guarantee"
      className={cn("pt-2", className)}
      {...props}
    >
      {children}
    </HorizonLamp>
  );
}

function MoonGuaranteeSeal({
  srcBase = "/images/subscriptions/guarantee-rosette",
  alt = "30 days money back guarantee",
  className,
}: {
  readonly srcBase?: string;
  readonly alt?: string;
  readonly className?: string;
}) {
  return (
    <HorizonLamp.Line>
      <HorizonLamp.Medallion className={cn("size-36 sm:size-44 lg:size-48", className)}>
        <picture className="block size-full drop-shadow-[0_10px_24px_rgba(3,3,16,0.72)]">
          <source srcSet={`${srcBase}.webp`} type="image/webp" />
          <img
            src={`${srcBase}.png`}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full object-contain"
          />
        </picture>
      </HorizonLamp.Medallion>
    </HorizonLamp.Line>
  );
}

function MoonGuaranteeCopy({
  title = "Your money back, for 30 days",
  description = "One full lunar cycle to feel at home. Plus a 7-day free trial on paid plans.",
  className,
}: {
  readonly title?: string;
  readonly description?: string;
  readonly className?: string;
}) {
  return (
    <HorizonLamp.Content className={cn("mt-3 px-4", className)}>
      <h3 className="font-serif text-xl text-foreground sm:text-2xl">{title}</h3>
      <p className="max-w-md text-xs leading-relaxed text-balance text-muted-foreground sm:text-sm">
        {description}
      </p>
    </HorizonLamp.Content>
  );
}

const MoonGuarantee = Object.assign(MoonGuaranteeRoot, {
  Seal: MoonGuaranteeSeal,
  Copy: MoonGuaranteeCopy,
});

export { MoonGuarantee, MoonGuaranteeCopy, MoonGuaranteeSeal };
