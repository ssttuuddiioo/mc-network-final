import { useMemo, useRef } from "react";
import { transform } from "framer-motion";

// Transform the provided x, y and scale motion values based on changes
// in the provided planeX and planeY motion values with 45+ scaling layers
export function useIconTransform({
  x,
  y,
  scale,
  planeX,
  planeY,
  xOffset,
  yOffset,
  dimensions
}) {
  // Keep track of our calculated x and y scales
  const xScale = useRef(1);
  const yScale = useRef(1);

  // Create responsive screen ranges based on current dimensions
  const { device } = dimensions;
  
  // Create multiple concentric zones for 45+ layers of scaling
  // Account for FilterBar offset from CSS (.device has top: 60px/80px)
  const filterBarOffset = window.innerWidth <= 768 ? 80 : 60; // Mobile vs desktop
  const centerX = device.width / 2;
  const centerY = (device.height - filterBarOffset) / 2; // Center of the visible content area
  const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
  
  // Function to calculate distance-based scale with center being largest
  const calculateDistanceScale = (screenX, screenY) => {
    const distanceFromCenter = Math.sqrt(
      Math.pow(screenX - centerX, 2) + Math.pow(screenY - centerY, 2)
    );
    
    // Create 50 distinct scaling layers with center being largest
    const normalizedDistance = Math.min(distanceFromCenter / maxDistance, 1);
    const layer = Math.floor(normalizedDistance * 50); // 50 layers
    
    // Invert the scaling so center is largest (1.0) and edges are smallest (0.3)
    const layerScale = 1.0 - (layer / 50) * 0.7; // Scale from 1.0 to 0.3
    
    // Add smooth interpolation within layers for even smoother scaling
    const layerProgress = (normalizedDistance * 50) - layer;
    const nextLayerScale = 1.0 - ((layer + 1) / 50) * 0.7;
    
    return Math.max(layerScale + (nextLayerScale - layerScale) * layerProgress, 0.3);
  };
  
  // Enhanced screen ranges for larger circles and spacing
  const createScreenRange = (axis) => [
    -200, // Extended range for larger elements
    200,
    device[axis] - 200,
    device[axis] + 200
  ];
  
  const offsetRange = [100, 0, 0, -100]; // Larger offsets for bigger elements
  
  const xRange = createScreenRange("width");
  const yRange = createScreenRange("height");
  
  const mapScreenToXOffset = transform(xRange, offsetRange);
  const mapScreenToYOffset = transform(yRange, offsetRange);

  // Store current plane positions for distance calculation
  const currentPlaneX = useRef(0);
  const currentPlaneY = useRef(0);

  useMemo(() => {
    // Transform x and scale based on planeX
    const transformX = v => {
      currentPlaneX.current = v;
      // Calculate circle position relative to the content area center
      // xOffset and yOffset are the circle's position in the grid
      // v is the current plane drag offset
      const contentX = xOffset + v; // Circle's X position in content area
      const contentY = yOffset + currentPlaneY.current; // Circle's Y position in content area
      
      // Calculate distance from content area center
      xScale.current = calculateDistanceScale(contentX, contentY);
      const newScale = Math.min(xScale.current, yScale.current);

      scale.set(newScale);
      x.set(mapScreenToXOffset(contentX));
    };

    return planeX.onRenderRequest(transformX);
  }, [planeX, scale, x, xOffset, yOffset, centerX, centerY, maxDistance]);

  useMemo(() => {
    // Transform y and scale based on planeY
    const transformY = v => {
      currentPlaneY.current = v;
      // Calculate circle position relative to the content area center
      const contentX = xOffset + currentPlaneX.current; // Circle's X position in content area
      const contentY = yOffset + v; // Circle's Y position in content area
      
      // Calculate distance from content area center
      yScale.current = calculateDistanceScale(contentX, contentY);
      const newScale = Math.min(xScale.current, yScale.current);
      
      scale.set(newScale);
      y.set(mapScreenToYOffset(contentY));
    };

    return planeY.onRenderRequest(transformY);
  }, [planeY, scale, y, xOffset, yOffset, centerX, centerY, maxDistance]);
}
