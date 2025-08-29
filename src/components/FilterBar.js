import React, { useState } from "react";
import { motion } from "framer-motion";

export function FilterBar({ 
  selectedIndustries, 
  onIndustryChange, 
  allIndustries,
  viewMode,
  onViewModeChange
}) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleIndustryToggle = (industry) => {
    if (selectedIndustries.includes(industry)) {
      onIndustryChange(selectedIndustries.filter(i => i !== industry));
    } else {
      onIndustryChange([...selectedIndustries, industry]);
    }
  };

  const clearFilters = () => {
    onIndustryChange([]);
  };

  return (
    <motion.div 
      className="filter-bar"
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
        padding: "12px 20px",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        gap: "16px",
        flexWrap: "wrap"
      }}
    >


      {/* Filter Toggle */}
      <motion.button
        onClick={() => setIsFilterOpen(!isFilterOpen)}
        style={{
          padding: "8px 16px",
          backgroundColor: isFilterOpen ? "#FAC853" : "white",
          color: isFilterOpen ? "black" : "#333",
          border: "1px solid #FAC853",
          borderRadius: "20px",
          cursor: "pointer",
          fontSize: "14px",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          display: "flex",
          alignItems: "center",
          gap: "8px"
        }}
        whileTap={{ scale: 0.95 }}
      >
        <span role="img" aria-label="Search">🔍</span> Filters {selectedIndustries.length > 0 && `(${selectedIndustries.length})`}
      </motion.button>

      {/* View Mode Toggle */}
      <div style={{ display: "flex", backgroundColor: "#f0f0f0", borderRadius: "20px", padding: "2px" }}>
        <motion.button
          onClick={() => onViewModeChange("grid")}
          style={{
            padding: "6px 12px",
            backgroundColor: viewMode === "grid" ? "#FAC853" : "transparent",
            color: viewMode === "grid" ? "black" : "#666",
            border: "none",
            borderRadius: "18px",
            cursor: "pointer",
            fontSize: "12px",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
          }}
          whileTap={{ scale: 0.95 }}
        >
          <span role="img" aria-label="Grid view">⚪</span> Grid
        </motion.button>
        <motion.button
          onClick={() => onViewModeChange("list")}
          style={{
            padding: "6px 12px",
            backgroundColor: viewMode === "list" ? "#FAC853" : "transparent",
            color: viewMode === "list" ? "black" : "#666",
            border: "none",
            borderRadius: "18px",
            cursor: "pointer",
            fontSize: "12px",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
          }}
          whileTap={{ scale: 0.95 }}
        >
          <span role="img" aria-label="List view">📋</span> List
        </motion.button>
      </div>



      {/* Industry Filters Dropdown */}
      {isFilterOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            position: "absolute",
            top: "100%",
            left: "20px",
            right: "20px",
            backgroundColor: "white",
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "16px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            alignItems: "center"
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: "bold", marginRight: "8px" }}>
            Industries:
          </span>
          
          {allIndustries.map(industry => (
            <motion.button
              key={industry}
              onClick={() => handleIndustryToggle(industry)}
              style={{
                padding: "4px 12px",
                backgroundColor: selectedIndustries.includes(industry) ? "#FAC853" : "#f0f0f0",
                color: selectedIndustries.includes(industry) ? "black" : "#333",
                border: "none",
                borderRadius: "16px",
                cursor: "pointer",
                fontSize: "12px",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
              }}
              whileTap={{ scale: 0.95 }}
            >
              {industry}
            </motion.button>
          ))}
          
          {selectedIndustries.length > 0 && (
            <motion.button
              onClick={clearFilters}
              style={{
                padding: "4px 12px",
                backgroundColor: "#ff6b6b",
                color: "white",
                border: "none",
                borderRadius: "16px",
                cursor: "pointer",
                fontSize: "12px",
                marginLeft: "8px"
              }}
              whileTap={{ scale: 0.95 }}
            >
              Clear All
            </motion.button>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
