import React from 'react';
import { DmCategoryCard } from '../types';
import { CategoryIllustration } from './CategoryIllustrations';

interface CategoryCardProps {
  card: DmCategoryCard;
  onClick?: () => void;
  compact?: boolean;
  interactive?: boolean;
}

/**
 * Component Card chuẩn theo hình ảnh mẫu AdminTNB.com:
 * - Phía trên: Hình minh họa sắc nét căn giữa trên nền trắng
 * - Phía dưới: Khối hộp màu chủ đạo với gờ hình thang tối màu (trapezoid 3D cap),
 *   tiêu đề chữ trắng IN HOA đậm và ô mô tả nền trắng 2 dòng ở giữa.
 */
export const CategoryCard: React.FC<CategoryCardProps> = ({
  card,
  onClick,
  compact = false,
  interactive = true,
}) => {
  const Component = interactive ? 'button' : 'div';

  return (
    <Component
      type={interactive ? 'button' : undefined}
      onClick={interactive ? onClick : undefined}
      className={`group w-full text-left flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-slate-900 rounded-sm ${
        interactive ? 'dm-tnb-card-interactive cursor-pointer' : ''
      }`}
      aria-label={`Mở danh mục ${card.title}`}
    >
      {/* Artwork / Illustration Zone */}
      <div
        className={`w-full flex items-end justify-center overflow-visible ${
          compact ? 'h-[118px] pb-1.5' : 'h-[158px] sm:h-[172px] pb-2'
        }`}
      >
        <div className="dm-tnb-illustration-wrap w-full h-full flex items-end justify-center px-2">
          <CategoryIllustration
            type={card.illustrationKey}
            className="w-auto h-full max-w-[205px] object-contain"
          />
        </div>
      </div>

      {/* 3D Trapezoid Folded Cap + Main Colored Banner */}
      <div className="w-full flex flex-col">
        {/* Darker beveled trapezoid top edge */}
        <div
          className="dm-tnb-trapezoid-cap w-full"
          style={{
            height: compact ? '10px' : '13px',
            backgroundColor: card.capColor,
          }}
        />

        {/* Colored Banner Container with Inset White Description Box */}
        <div
          className="w-full transition-shadow duration-200 group-hover:shadow-md"
          style={{
            backgroundColor: card.primaryColor,
            paddingLeft: compact ? '6px' : '8px',
            paddingRight: compact ? '6px' : '8px',
            paddingBottom: compact ? '6px' : '8px',
            paddingTop: '0px',
          }}
        >
          {/* Card Title */}
          <div
            className={`w-full text-center font-black uppercase tracking-[0.03em] text-white leading-none ${
              compact ? 'py-2 text-[15px]' : 'py-[11px] text-[18px] sm:text-[19.5px]'
            }`}
          >
            {card.title}
          </div>

          {/* White Inset Description Rectangle */}
          <div
            className={`w-full bg-white flex flex-col items-center justify-center text-center ${
              compact ? 'h-[42px] px-1.5 py-1' : 'h-[50px] sm:h-[52px] px-1.5 py-1.5'
            }`}
          >
            <p
              className={`font-extrabold uppercase text-[#111827] leading-[1.38] tracking-[-0.015em] ${
                compact ? 'text-[8.5px]' : 'text-[9.5px] xl:text-[10px]'
              }`}
            >
              <span className="block">{card.descriptionLine1}</span>
              {card.descriptionLine2 && <span className="block">{card.descriptionLine2}</span>}
            </p>
          </div>
        </div>
      </div>
    </Component>
  );
};
