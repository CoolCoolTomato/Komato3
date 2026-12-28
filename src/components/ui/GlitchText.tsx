import type { CSSProperties, FC } from 'react';
import { cn } from '@/lib/utils';

interface GlitchTextProps {
  children: string;
  speed?: number;
  enableShadows?: boolean;
  enableOnHover?: boolean;
  className?: string;
}

interface CustomCSSProperties extends CSSProperties {
  '--after-duration': string;
  '--before-duration': string;
  '--after-shadow': string;
  '--before-shadow': string;
}

const GlitchText: FC<GlitchTextProps> = ({
  children,
  speed = 0.5,
  enableShadows = true,
  enableOnHover = false,
  className = ''
}) => {
  const inlineStyles: CustomCSSProperties = {
    '--after-duration': `${speed * 3}s`,
    '--before-duration': `${speed * 2}s`,
    '--after-shadow': enableShadows ? '-5px 0 #502828' : 'none',
    '--before-shadow': enableShadows ? '5px 0 #502828' : 'none'
  };

  return (
    <div
      className={cn(
        'relative mx-auto cursor-pointer text-[clamp(4rem,10vw,8rem)] font-black whitespace-nowrap text-[#ff3f32] select-none',
        'before:absolute before:top-0 before:-left-2.5 before:overflow-hidden before:bg-black before:text-[#ff3f32] before:[clip-path:inset(0)] before:[text-shadow:var(--before-shadow)]',
        'after:absolute after:top-0 after:left-2.5 after:overflow-hidden after:bg-black after:text-[#ff3f32] after:[clip-path:inset(0)] after:[text-shadow:var(--after-shadow)]',
        enableOnHover
          ? "before:content-[''] after:content-[''] before:opacity-0 after:opacity-0 hover:before:content-[attr(data-text)] hover:after:content-[attr(data-text)] hover:before:opacity-100 hover:after:opacity-100 hover:before:animate-glitch-before hover:after:animate-glitch-after"
          : 'before:content-[attr(data-text)] after:content-[attr(data-text)] before:animate-glitch-before after:animate-glitch-after',
        className
      )}
      style={inlineStyles}
      data-text={children}
    >
      {children}
    </div>
  );
};

export default GlitchText;
