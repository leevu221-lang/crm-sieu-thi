import React from 'react';
import { BrandConfig, StickerContentData, StickerRendererKey, StickerStyleConfig } from '../types';
import { GiaSocStickerSvg } from './GiaSocTemplates';
import { GioVangStickerSvg } from './GioVangTemplates';
import { TrienKhaiStickerSvg } from './TrienKhaiTemplates';
import { EventStickerSvg } from './EventTemplates';
import { BanChayStickerSvg } from './BanChayTemplates';

export interface StickerArtworkProps {
  rendererKey: StickerRendererKey;
  content: StickerContentData;
  style: StickerStyleConfig;
  brand: BrandConfig;
  instanceId: string;
}

/**
 * Renders the inner vector <g> artwork of any sticker template.
 * Used both inside standalone previews AND embedded inside multi-sticker SVG print sheets!
 */
export const StickerArtworkGroup: React.FC<StickerArtworkProps> = ({
  rendererKey,
  content,
  style,
  brand,
  instanceId,
}) => {
  if (rendererKey.startsWith('gs-')) {
    return (
      <GiaSocStickerSvg
        rendererKey={rendererKey}
        content={content}
        style={style}
        brand={brand}
        instanceId={instanceId}
      />
    );
  }
  if (rendererKey.startsWith('gv-')) {
    return (
      <GioVangStickerSvg
        rendererKey={rendererKey}
        content={content}
        style={style}
        brand={brand}
        instanceId={instanceId}
      />
    );
  }
  if (rendererKey.startsWith('tk-')) {
    return (
      <TrienKhaiStickerSvg
        rendererKey={rendererKey}
        content={content}
        style={style}
        brand={brand}
        instanceId={instanceId}
      />
    );
  }
  if (rendererKey.startsWith('ev-')) {
    return (
      <EventStickerSvg
        rendererKey={rendererKey}
        content={content}
        style={style}
        brand={brand}
        instanceId={instanceId}
      />
    );
  }
  return (
    <BanChayStickerSvg
      rendererKey={rendererKey}
      content={content}
      style={style}
      brand={brand}
      instanceId={instanceId}
    />
  );
};

interface StandaloneStickerSvgProps extends StickerArtworkProps {
  viewBoxWidth: number;
  viewBoxHeight: number;
  svgRef?: React.Ref<SVGSVGElement>;
  className?: string;
  inlineStyle?: React.CSSProperties;
}

/**
 * Standalone <svg> wrapper for live single-sticker canvas preview, gallery thumbnails, and SVG/PNG export.
 */
export const StandaloneStickerSvg: React.FC<StandaloneStickerSvgProps> = ({
  rendererKey,
  content,
  style,
  brand,
  instanceId,
  viewBoxWidth,
  viewBoxHeight,
  svgRef,
  className,
  inlineStyle,
}) => {
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        display: 'block',
        userSelect: 'none',
        ...inlineStyle,
      }}
    >
      <StickerArtworkGroup
        rendererKey={rendererKey}
        content={content}
        style={style}
        brand={brand}
        instanceId={instanceId}
      />
    </svg>
  );
};
