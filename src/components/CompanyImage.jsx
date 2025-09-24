import React, { useState, useEffect } from 'react';
import { getEmojiPlaceholder } from '../utils/emojiPlaceholders';

const CompanyImage = ({ company, imageType = 'logo', style, className }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Reset state when company or imageType changes
    setImageSrc(null);
    setError(false);

    if (!company || !company.id) {
        setError(true);
        return;
    }

    const extensions = ['png', 'jpg', 'jpeg', 'svg', 'webp'];
    const basePath = `/images/companies/${imageType}s/${company.id}`;
    
    // Set a preferred initial path. The onError will handle cycling through others.
    const initialSrc = `${basePath}.${imageType === 'logo' ? 'png' : 'jpg'}`;
    setImageSrc(`${initialSrc}?t=${new Date().getTime()}`); // Cache-busting timestamp

  }, [company, imageType]);

  const handleError = () => {
    const currentSrc = imageSrc;
    if (!currentSrc) {
        setError(true);
        return;
    }

    const extensions = ['png', 'jpg', 'jpeg', 'svg', 'webp'];
    const currentExt = currentSrc.split('.').pop();
    const currentIndex = extensions.indexOf(currentExt);
    
    // Try the next extension in the list
    if (currentIndex > -1 && currentIndex < extensions.length - 1) {
        const nextExt = extensions[currentIndex + 1];
        const nextSrc = currentSrc.replace(`.${currentExt}`, `.${nextExt}`);
        setImageSrc(`${nextSrc}?t=${new Date().getTime()}`); // Cache-busting timestamp
    } else {
        // If we've tried all extensions, show the fallback
        setError(true);
    }
  };

  if (error || !imageSrc) {
    return (
      <div
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg-secondary)',
          fontSize: (style && style.height) ? style.height / 2 : '24px', // Estimate font size from height
          userSelect: 'none'
        }}
        className={className}
      >
        {getEmojiPlaceholder(company)}
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={`${company.name} ${imageType}`}
      style={style}
      className={className}
      onError={handleError}
    />
  );
};

export default CompanyImage;
