import type { CollageStyle } from './styles/types';
export default function StyleThumbnail({
  thumbnail,
  shape,
}: Pick<CollageStyle, 'thumbnail' | 'shape'>) {
  const { detail } = thumbnail;
  return (
    <span className="style-thumbnail">
      <svg viewBox="0 0 48 36" aria-hidden="true">
        {thumbnail.background && <rect width="48" height="36" rx="2" fill={thumbnail.background} />}
        {thumbnail.tiles.map((tile, index) => {
          const w = tile.w * 48,
            h = tile.h * 36,
            border = thumbnail.border,
            innerW = Math.max(0, w - border * 2),
            innerH = Math.max(0, h - border - thumbnail.bottom);
          return (
            <g
              key={index}
              transform={`translate(${(tile.x + tile.w / 2) * 48} ${(tile.y + tile.h / 2) * 36}) rotate(${(tile.angle * 180) / Math.PI})`}
            >
              {shape ? (
                <>
                  <path d={shape.path(w, h)} fill={thumbnail.frame} />
                  <path d={shape.path(innerW, innerH)} fill={thumbnail.image} />
                </>
              ) : (
                <>
                  <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={thumbnail.frame} />
                  <rect
                    x={-w / 2 + border}
                    y={-h / 2 + border}
                    width={innerW}
                    height={innerH}
                    fill={thumbnail.image}
                  />
                </>
              )}
            </g>
          );
        })}
        {detail && (
          <path d={detail.path} fill="none" stroke={detail.color} strokeDasharray={detail.dash} />
        )}
      </svg>
    </span>
  );
}
