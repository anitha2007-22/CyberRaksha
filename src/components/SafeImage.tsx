import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackTitle?: string;
  fallbackIcon?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  style,
  fallbackTitle = 'CyberRaksha Visual Preview',
  fallbackIcon = 'shield_lock',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex flex-col items-center justify-center gap-3 bg-surface-container-low border border-outline-variant text-on-surface-variant p-6 ${className}`}
      >
        <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            {fallbackIcon}
          </span>
        </div>
        <span className="font-label text-label-md text-on-surface">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      style={style}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
