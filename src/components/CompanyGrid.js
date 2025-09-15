import React, { useState, useMemo, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { useHistory } from "react-router-dom";
import { CompanyItem } from "./CompanyItem";
import { FilterBar } from "./FilterBar";
import { getResponsiveDimensions } from "../AppleWatchDock/settings";
import { loadCompaniesFromCSV } from "../data/companies";
import { subscribeToDataChanges } from "../utils/dataStorage";

export function CompanyGrid() {
  const [dimensions, setDimensions] = React.useState(() => getResponsiveDimensions());
  const [selectedIndustries, setSelectedIndustries] = useState([]);
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const history = useHistory();

  // Update dimensions on window resize
  React.useEffect(() => {
    const handleResize = () => {
      setDimensions(getResponsiveDimensions());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load companies from CSV on mount
  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const csvCompanies = await loadCompaniesFromCSV();
        setCompanies(csvCompanies);
        console.log('Loaded companies in CompanyGrid:', csvCompanies.length);
      } catch (error) {
        console.error('Failed to load companies:', error);
        setCompanies([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();

    // Subscribe to admin data changes
    const unsubscribe = subscribeToDataChanges(() => {
      console.log('Admin data changed, reloading companies...');
      loadData();
    });

    return unsubscribe;
  }, []);

  // Filter companies based on industry
  const filteredCompanies = useMemo(() => {
    return companies.filter(company => {
      const matchesIndustry = selectedIndustries.length === 0 ||
                             selectedIndustries.some(industry => 
                               company.industry.includes(industry)
                             );
      
      return matchesIndustry;
    });
  }, [companies, selectedIndustries]);

  // Create grid layout for filtered companies
  const grid = React.useMemo(() => {
    const { rows, cols } = dimensions.grid;
    const gridItems = [];
    
    // Fill grid with filtered companies, repeat if necessary
    for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
      for (let colIndex = 0; colIndex < cols; colIndex++) {
        const companyIndex = (rowIndex * cols + colIndex) % filteredCompanies.length;
        if (filteredCompanies.length > 0) {
          gridItems.push({
            row: rowIndex,
            col: colIndex,
            company: filteredCompanies[companyIndex],
            id: `${rowIndex}-${colIndex}-${filteredCompanies[companyIndex].id}`
          });
        }
      }
    }
    
    return gridItems;
  }, [dimensions.grid, filteredCompanies]);

  // Calculate initial position to minimize borders and fill screen
  const { device, grid: gridDims } = dimensions;
  const { cellWidth, cellHeight, cols, rows } = gridDims;
  
  const gridWidth = cols * cellWidth;
  const gridHeight = rows * cellHeight;
  
  const initialX = -(gridWidth - device.width) / 2;
  const initialY = -(gridHeight - device.height) / 2;

  const x = useMotionValue(initialX);
  const y = useMotionValue(initialY);
  
  // Track dragging state to prevent accidental clicks
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const DRAG_THRESHOLD = 10; // pixels

  // Calculate drag constraints to minimize borders
  const dragConstraints = {
    left: -(gridWidth - device.width),
    right: 0,
    top: -(gridHeight - device.height), 
    bottom: 0
  };

  // Update motion values when dimensions change
  React.useEffect(() => {
    x.set(initialX);
    y.set(initialY);
  }, [dimensions, x, y, initialX, initialY]);

  // Handle company click (only if not dragging)
  const handleCompanyClick = (company) => {
    if (!isDragging) {
      history.push(`/company/${company.id}`);
    }
  };

  // Get all unique industries for filter
  const allIndustries = useMemo(() => {
    const industries = new Set();
    companies.forEach(company => {
      company.industry.forEach(ind => industries.add(ind));
    });
    return Array.from(industries).sort();
  }, [companies]);

  if (loading) {
    return (
      <motion.div 
        className="loading"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          fontSize: "18px",
          color: "var(--text-secondary)",
          backgroundColor: "var(--bg-primary)"
        }}
      >
        Loading companies...
      </motion.div>
    );
  }

  if (companies.length === 0) {
    return (
      <motion.div 
        className="loading"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          fontSize: "18px",
          color: "var(--text-secondary)",
          backgroundColor: "var(--bg-primary)"
        }}
      >
        No companies found. Please check the CSV file.
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="company-grid-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Conditionally show FilterBar */}
      {showFilters && (
        <FilterBar
          selectedIndustries={selectedIndustries}
          onIndustryChange={setSelectedIndustries}
          allIndustries={allIndustries}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      )}
      
      {/* Floating Filter Icon */}
      <motion.button
        onClick={() => setShowFilters(!showFilters)}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          backgroundColor: "var(--accent-primary)",
          color: "var(--bg-primary)",
          border: "none",
          cursor: "pointer",
          fontSize: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          boxShadow: "0 8px 32px var(--shadow)",
          fontWeight: "600"
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
      >
        {showFilters ? "✕" : "🔍"}
      </motion.button>
      
      <div className="device" style={{ ...device, top: showFilters ? 60 : 0, height: showFilters ? "calc(100vh - 60px)" : "100vh" }}>
        <motion.div
          drag
          dragConstraints={dragConstraints}
          onDragStart={(event, info) => {
            dragStartPos.current = { x: info.point.x, y: info.point.y };
            setIsDragging(false); // Reset at start
          }}
          onDrag={(event, info) => {
            const deltaX = Math.abs(info.point.x - dragStartPos.current.x);
            const deltaY = Math.abs(info.point.y - dragStartPos.current.y);
            
            // If movement exceeds threshold, consider it a drag
            if (deltaX > DRAG_THRESHOLD || deltaY > DRAG_THRESHOLD) {
              setIsDragging(true);
            }
          }}
          onDragEnd={() => {
            // Keep dragging state for a brief moment to prevent immediate clicks
            setTimeout(() => setIsDragging(false), 100);
          }}
          style={{
            width: gridWidth,
            height: gridHeight,
            x,
            y,
            background: "transparent"
          }}
        >
          {grid.map((item) => (
            <CompanyItem 
              key={item.id}
              row={item.row} 
              col={item.col} 
              company={item.company}
              planeX={x} 
              planeY={y}
              dimensions={dimensions}
              onClick={() => handleCompanyClick(item.company)}
              layoutId={`company-${item.company.id}`}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
