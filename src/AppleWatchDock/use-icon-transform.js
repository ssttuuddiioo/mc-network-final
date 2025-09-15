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
  const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY) * 0.85; // Smaller effective radius for more responsive scaling
  
  // Function to calculate distance-based scale with center being largest
  const calculateDistanceScale = (screenX, screenY) => {
    const distanceFromCenter = Math.sqrt(
      Math.pow(screenX - centerX, 2) + Math.pow(screenY - centerY, 2)
    );
    
    // Create 80 distinct scaling layers for more granular responsiveness
    const normalizedDistance = Math.min(distanceFromCenter / maxDistance, 1);
    const layer = Math.floor(normalizedDistance * 80); // 80 layers for smoother transitions
    
    // More dramatic scaling with steeper curve for better reactivity
    const scaleCurve = Math.pow(1 - normalizedDistance, 1.5); // Exponential curve
    const layerScale = 0.3 + scaleCurve * 1.0; // Scale from 1.3 to 0.3
    
    // Enhanced smooth interpolation for ultra-responsive scaling
    const layerProgress = (normalizedDistance * 80) - layer;
    const nextScaleCurve = Math.pow(1 - Math.min((layer + 1) / 80, 1), 1.5);
    const nextLayerScale = 0.3 + nextScaleCurve * 1.0;
    
    // Add micro-interpolation for buttery smooth scaling
    const finalScale = layerScale + (nextLayerScale - layerScale) * layerProgress;
    return Math.max(finalScale, 0.25);
  };
  
  // More responsive screen ranges for immediate feedback
  const createScreenRange = (axis) => [
    -150, // Tighter range for more immediate scaling response
    150,
    device[axis] - 150,
    device[axis] + 150
  ];
  
  const offsetRange = [80, 0, 0, -80]; // More responsive offsets
  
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
