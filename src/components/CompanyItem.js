import React from "react";
import { motion, useMotionValue } from "framer-motion";
import { useIconTransform } from "../AppleWatchDock/use-icon-transform";

// Generate placeholder logo URL
const getPlaceholderLogo = (name) => {
  const colors = ['FAC853', 'FF6B6B', '4ECDC4', '45B7D1', '96C93F', 'FFEAA7'];
  const colorIndex = name.length % colors.length;
  const initials = name.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase();
  return `https://via.placeholder.com/200x200/${colors[colorIndex]}/000000?text=${initials}`;
};

export function CompanyItem({ row, col, company, planeX, planeY, dimensions, onClick, layoutId }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);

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
        border: "none",
        cursor: "pointer",
        contain: "strict",
        background: "white",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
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
          // Fallback to placeholder if image fails to load
          const placeholder = getPlaceholderLogo(company.name);
          if (e.target.src !== placeholder) {
            e.target.src = placeholder;
          }
        }}
      />
      

    </motion.button>
  );
}
