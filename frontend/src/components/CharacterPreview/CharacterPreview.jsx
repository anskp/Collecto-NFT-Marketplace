import React, { useMemo } from 'react';
import { createAvatar } from '@dicebear/core';
import { adventurer } from '@dicebear/collection';

const CharacterPreview = ({ traits }) => {
  // Generate avatar SVG using DiceBear adventurer style
  const avatarSvg = useMemo(() => {
    try {
      const avatar = createAvatar(adventurer, {
        seed: traits.seed || Math.random().toString(),
        backgroundColor: traits.backgroundColor || ['b6e3f4'],
        backgroundType: traits.backgroundType || ['solid'],
        eyebrows: traits.eyebrows || ['variant01'],
        eyes: traits.eyes || ['variant01'],
        features: traits.features || [],
        glasses: traits.glasses || [],
        hair: traits.hair || ['long01'],
        hairColor: traits.hairColor || ['0e0e0e'],
        mouth: traits.mouth || ['variant01'],
        skinColor: traits.skinColor || ['ecad80']
      });

      return avatar.toString();
    } catch (error) {
      console.error('Avatar generation error:', error);
      return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#9333EA"/></svg>';
    }
  }, [traits]);

  return (
    <div 
      className="w-full h-full"
      dangerouslySetInnerHTML={{ __html: avatarSvg }}
    />
  );
};

export default CharacterPreview;
