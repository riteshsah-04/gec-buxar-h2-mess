interface CollegeLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  light?: boolean;
  floating?: boolean;
}

const logoSrc = '/assets/ChatGPT_Image_Aug_6,_2026,_04_53_18_PM.png';

const sizes = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-24 w-24 sm:h-28 sm:w-28',
};

export default function CollegeLogo({ size = 'md', showWordmark = false, light = false, floating = false }: CollegeLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${showWordmark ? '' : 'justify-center'}`}>
      <div className={`logo-3d relative shrink-0 overflow-hidden rounded-full ${sizes[size]} ${light ? 'bg-white/95' : 'bg-white'} p-1.5 ${floating ? 'animate-float' : ''}`}>
        <img
          src={logoSrc}
          alt="Government Engineering College Buxar official logo"
          className="h-full w-full rounded-full object-contain"
        />
      </div>
      {showWordmark && (
        <div className="leading-tight">
          <div className={`text-sm font-bold tracking-tight ${light ? 'text-white' : 'text-slate-800'}`}>
            GEC Buxar
          </div>
          <div className={`text-[10px] font-medium ${light ? 'text-blue-100/80' : 'text-slate-500'}`}>
            Government Engineering College
          </div>
        </div>
      )}
    </div>
  );
}
