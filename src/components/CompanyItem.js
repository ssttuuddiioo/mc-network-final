import React, { useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import { useIconTransform } from "../AppleWatchDock/use-icon-transform";
import { getEmojiPlaceholder, isValidLogoUrl } from "../utils/emojiPlaceholders";


export function CompanyItem({ row, col, company, planeX, planeY, dimensions, onClick, layoutId }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const [useEmoji, setUseEmoji] = useState(!isValidLogoUrl(company.logo));

  const { icon, grid } = dimensions;
  const { cellWidth, cellHeight } = grid;

  // Calculate the origin x and y offsets using proper grid positioning
  // Hexagonal offset for Apple Watch style arrangement
  const xOffset = col * cellWidth + (row % 2) * (cellWidth / 2);
  const yOffset = row * cellHeight;

  // Transform the icon's x, y and scale based on the position of the draggable plane
  useIconTransform({ 
    x, 
    y, 
    scale, 
    planeX, 
    planeY, 
    xOffset, 
    yOffset, 
    dimensions 
  });

  return (
    <motion.button
      layoutId={layoutId}
      onClick={onClick}
      style={{
        position: "absolute",
        left: xOffset,
        top: yOffset,
        x,
        y,
        scale,
        width: icon.size,
        height: icon.size,
        borderRadius: "50%",
        border: "1px solid var(--border)",
        cursor: "pointer",
        contain: "strict",
        background: "var(--bg-card)",
        boxShadow: "0 8px 24px var(--shadow)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0
      }}
      whileTap={{ scale: 0.95 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30
      }}
    >
      {useEmoji ? (
        <div
          style={{
            fontSize: "256px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            userSelect: "none"
          }}
        >
          {getEmojiPlaceholder(company)}
        </div>
      ) : (
        <motion.img
          src={company.logo}
          alt={`${company.name} logo`}
          style={{
            width: "80%",
            height: "80%",
            objectFit: "contain",
            borderRadius: "50%"
          }}
          loading="lazy"
          onError={(e) => {
            // Switch to emoji if image fails to load
            setUseEmoji(true);
          }}
        />
      )}
      

    </motion.button>
  );
}
