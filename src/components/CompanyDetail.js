import React from "react";
import { motion } from "framer-motion";
import { useParams, useHistory } from "react-router-dom";
import { loadCompaniesFromCSV } from "../data/companies";
import { subscribeToDataChanges } from "../utils/dataStorage";

// Generate placeholder image URL
const getPlaceholderImage = (name, index) => {
  const colors = ['FF6B6B', '4ECDC4', '45B7D1', '96C93F', 'FFEAA7', 'DDA0DD'];
  const colorIndex = (name.length + index) % colors.length;
  return `https://via.placeholder.com/800x400/${colors[colorIndex]}/FFFFFF?text=${encodeURIComponent(name)}`;
};

export function CompanyDetail() {
  const { id } = useParams();
  const history = useHistory();
  const [companies, setCompanies] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const company = companies.find(c => c.id === id);

  // Load companies from CSV on mount
  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const csvCompanies = await loadCompaniesFromCSV();
        setCompanies(csvCompanies);
        console.log('Loaded companies in CompanyDetail:', csvCompanies.length);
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
      console.log('Admin data changed, reloading company details...');
      loadData();
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          fontSize: "18px",
          color: "#666"
        }}
      >
        Loading company details...
      </motion.div>
    );
  }

  if (!company) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          fontSize: "24px",
          color: "#666"
        }}
      >
        Company not found
      </motion.div>
    );
  }

  const handleBack = () => {
    history.push("/");
  };

  return (
    <motion.div
      className="company-detail"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        minHeight: "100vh",
        backgroundColor: "white",
        position: "relative"
      }}
    >
      {/* Header with Back Button */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
          padding: "16px 20px",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          gap: "16px"
        }}
      >
        <motion.button
          onClick={handleBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 16px",
            backgroundColor: "#FAC853",
            color: "black",
            border: "none",
            borderRadius: "20px",
            cursor: "pointer",
            fontSize: "14px"
          }}
          whileTap={{ scale: 0.95 }}
        >
          ← Back to Grid
        </motion.button>
        
        <h1 style={{ 
          margin: 0, 
          fontSize: "24px", 
          color: "#333",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontWeight: "bold"
        }}>
          {company.name}
        </h1>
      </motion.header>

      {/* Hero Image */}
      {company.headerImage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            width: "100%",
            height: "300px",
            marginTop: "80px",
            overflow: "hidden"
          }}
        >
          <img
            src={company.headerImage}
            alt={`${company.name} hero`}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover"
            }}
            onError={(e) => {
              const placeholder = getPlaceholderImage(company.name, 1);
              if (e.target.src !== placeholder) {
                e.target.src = placeholder;
              }
            }}
          />
        </motion.div>
      )}

      {/* Main Content */}
      <main style={{ paddingTop: "40px", padding: "40px 20px 40px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          
          {/* Hero Section */}
          <motion.section
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "40px",
              alignItems: "center",
              marginBottom: "60px"
            }}
          >
            <motion.div
              layoutId={`company-${company.id}`}
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                overflow: "hidden",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
                backgroundColor: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <img
                src={company.logo}
                alt={`${company.name} logo`}
                style={{
                  width: "80%",
                  height: "80%",
                  objectFit: "contain"
                }}
                onError={(e) => {
                  // Fallback to placeholder if logo fails to load
                  const placeholder = `https://via.placeholder.com/200x200/4ECDC4/FFFFFF?text=${encodeURIComponent(company.name.slice(0, 2).toUpperCase())}`;
                  if (e.target.src !== placeholder) {
                    e.target.src = placeholder;
                  }
                }}
              />
            </motion.div>
            
            <div>
              <h2 style={{ 
                margin: "0 0 16px 0", 
                fontSize: "36px", 
                color: "#333",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: "bold"
              }}>
                {company.name}
              </h2>
              
              {company.tagline && company.tagline !== '[Tagline coming soon]' && (
                <p style={{ 
                  margin: "0 0 16px 0", 
                  fontSize: "20px", 
                  color: "#FAC853", 
                  fontStyle: "italic",
                  fontWeight: "500",
                  fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
                }}>
                  "{company.tagline}"
                </p>
              )}
              
              <p style={{ 
                margin: "0 0 20px 0", 
                fontSize: "18px", 
                color: "#666", 
                lineHeight: 1.6,
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: "normal"
              }}>
                {company.description}
              </p>
              
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {company.industry.map(ind => (
                  <span
                    key={ind}
                    style={{
                      padding: "6px 16px",
                      backgroundColor: "#FAC853",
                      color: "black",
                      borderRadius: "20px",
                      fontSize: "14px",
                      fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                      fontWeight: "500"
                    }}
                  >
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          </motion.section>



          {/* Detroit Story */}
          {company.detroitStory && company.detroitStory !== '[Detroit story coming soon]' && (
            <motion.section
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ marginBottom: "60px" }}
            >
              <h3 style={{ 
                fontSize: "24px", 
                marginBottom: "20px", 
                color: "#333",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: "bold"
              }}>
                Detroit Connection
              </h3>
              <div style={{
                padding: "30px",
                backgroundColor: "#f8f9fa",
                borderRadius: "12px",
                borderLeft: "4px solid #FAC853"
              }}>
                <p style={{ 
                  margin: 0, 
                  fontSize: "16px", 
                  color: "#333",
                  lineHeight: 1.7,
                  fontStyle: "italic",
                  fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                  fontWeight: "normal"
                }}>
                  {company.detroitStory}
                </p>
              </div>
            </motion.section>
          )}

          {/* Company Details Grid */}
          <motion.section
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "30px",
              marginBottom: "60px"
            }}
          >
            <QRCard />
            <InfoCard title="Funding" value={company.funding} />
            <InfoCard title="Employees" value={company.employees} />
            <InfoCard title="Location" value={company.location} />
            <InfoCard title="Founded" value={company.founded} />
          </motion.section>

          {/* Tags */}
          {company.tags && company.tags.length > 0 && (
            <motion.section
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <h3 style={{ 
                fontSize: "24px", 
                marginBottom: "20px", 
                color: "#333",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: "bold"
              }}>
                Tags
              </h3>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {company.tags.map(tag => (
                  <span
                    key={tag}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#f0f0f0",
                      color: "#333",
                      borderRadius: "20px",
                      fontSize: "14px",
                      fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                      fontWeight: "normal"
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </motion.section>
          )}
        </div>
      </main>
    </motion.div>
  );
}

function QRCard() {
  return (
    <motion.div
      style={{
        padding: "24px",
        backgroundColor: "#f8f9fa",
        borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        aspectRatio: "1", // Makes it square
        minHeight: "200px" // Ensure minimum size for bento feel
      }}
    >
      <img
        src="/qr.png"
        alt="QR Code"
        style={{
          width: "100%",
          height: "100%",
          maxWidth: "180px",
          maxHeight: "180px",
          objectFit: "contain"
        }}
      />
    </motion.div>
  );
}

function InfoCard({ title, value, isLink = false }) {
  return (
    <motion.div
      style={{
        padding: "24px",
        backgroundColor: "#f8f9fa",
        borderRadius: "12px",
        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)"
      }}
    >
      <h4 style={{ 
        margin: "0 0 12px 0", 
        fontSize: "14px", 
        color: "#666", 
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontWeight: "bold"
      }}>
        {title}
      </h4>
      {isLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: "16px",
            color: "#FAC853",
            textDecoration: "none",
            fontWeight: "500",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
          }}
        >
          {value}
        </a>
      ) : (
        <p style={{ 
          margin: 0, 
          fontSize: "16px", 
          color: "#333",
          fontWeight: "500",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
        }}>
          {value}
        </p>
      )}
    </motion.div>
  );
}
