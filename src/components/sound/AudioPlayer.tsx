import React, { useRef } from 'react';

import { getAssetUrl } from '../../constants/assets';

type AudioPlayerProps = {
  soundfile: string;
  preload?: 'none' | 'metadata' | 'auto';
  className?: string;
  decade?: number;
};

/**
 * Reusable audio player component
 * Automatically constructs the full asset URL from the CDN
 */
export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  soundfile,
  preload = 'metadata',
  className,
  decade,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 1970s recordings start playback 15s in, skipping the starting tone.
  const startOffset = decade === 1970 ? 15 : 0;

  return (
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <audio
      ref={audioRef}
      controls
      preload={preload}
      src={getAssetUrl(soundfile)}
      className={className}
      onLoadedMetadata={() => {
        if (startOffset > 0 && audioRef.current) {
          audioRef.current.currentTime = startOffset;
        }
      }}
    />
  );
};
