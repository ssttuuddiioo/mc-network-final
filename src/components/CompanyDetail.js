import React from "react";
import { motion } from "framer-motion";
import { useParams, useHistory } from "react-router-dom";
import { loadCompaniesFromCSV } from "../data/companies";
import { subscribeToDataChanges } from "../utils/dataStorage";
import { getEmojiPlaceholder, isValidLogoUrl } from "../utils/emojiPlaceholders";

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
  const [useEmojiLogo, setUseEmojiLogo] = React.useState(false);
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

  // Check if we should use emoji for the logo
  React.useEffect(() => {
    if (company) {
      setUseEmojiLogo(!isValidLogoUrl(company.logo));
    }
  }, [company]);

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
          color: "var(--text-secondary)",
          backgroundColor: "var(--bg-primary)"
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
          color: "var(--text-secondary)",
          backgroundColor: "var(--bg-primary)"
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
        backgroundColor: "var(--bg-primary)",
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
          backgroundColor: "var(--glass)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid var(--border)",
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
            backgroundColor: "var(--accent-primary)",
            color: "var(--bg-primary)",
            border: "none",
            borderRadius: "20px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600"
          }}
          whileTap={{ scale: 0.95 }}
        >
          ← Back to Grid
        </motion.button>
        
        <h1 style={{ 
          margin: 0, 
          fontSize: "24px", 
          color: "var(--text-primary)",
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
                boxShadow: "0 8px 32px var(--shadow)",
                backgroundColor: "var(--bg-card)",
                border: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {useEmojiLogo ? (
                <div
                  style={{
                    fontSize: "384px",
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
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  style={{
                    width: "80%",
                    height: "80%",
                    objectFit: "contain"
                  }}
                  onError={(e) => {
                    // Switch to emoji if image fails to load
                    setUseEmojiLogo(true);
                  }}
                />
              )}
            </motion.div>
            
            <div>
              <h2 style={{ 
                margin: "0 0 16px 0", 
                fontSize: "36px", 
                color: "var(--text-primary)",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: "bold"
              }}>
                {company.name}
              </h2>
              
              {company.tagline && company.tagline !== '[Tagline coming soon]' && (
                <p style={{ 
                  margin: "0 0 16px 0", 
                  fontSize: "20px", 
                  color: "var(--accent-primary)", 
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
                color: "var(--text-secondary)", 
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
                      backgroundColor: "var(--accent-primary)",
                      color: "var(--bg-primary)",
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
                color: "var(--text-primary)",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontWeight: "bold"
              }}>
                Detroit Connection
              </h3>
              <div style={{
                padding: "30px",
                backgroundColor: "var(--bg-card)",
                borderRadius: "16px",
                border: "1px solid var(--border)",
                boxShadow: "0 8px 32px var(--shadow)"
              }}>
                <p style={{ 
                  margin: 0, 
                  fontSize: "16px", 
                  color: "var(--text-secondary)",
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

          {/* Sophisticated Bento Box Grid */}
          <motion.section
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, 1fr)",
              gap: "24px",
              marginBottom: "60px",
              minHeight: "600px"
            }}
          >
            {/* Hero Overview Card - Large dominant */}
            <OverviewCard company={company} />
            
            {/* Key Metrics Card - Tall format on right */}
            <MetricsCard company={company} />
            
            {/* Location & Founded - Side by side */}
            <InfoCard 
              title="Location" 
              value={company.location} 
              gridArea="5 / 1 / 7 / 5"
              accent="warm"
            />
            
            <InfoCard 
              title="Founded" 
              value={company.founded} 
              gridArea="5 / 5 / 7 / 9"
              accent="neutral"
            />
            
            {/* QR Code Card - Small accent */}
            <QRCard />
            
            {/* Call to Action Card - Bottom spanning */}
            <CTACard company={company} />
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
                color: "var(--text-primary)",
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
                      backgroundColor: "var(--bg-card)",
                      color: "var(--text-secondary)",
                      border: "1px solid var(--border)",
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
        gridArea: "5 / 9 / 7 / 13",
        padding: "24px",
        backgroundColor: "var(--bg-card)",
        borderRadius: "24px",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 8px 32px var(--shadow-soft)",
        background: "var(--gradient-overlay), var(--bg-card)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden"
      }}
      whileHover={{ 
        scale: 1.02,
        boxShadow: "0 12px 40px var(--shadow)"
      }}
    >
      <img
        src="/qr.png"
        alt="Connect with us"
        style={{
          width: "80px",
          height: "80px",
          objectFit: "contain",
          marginBottom: "16px"
        }}
      />
      <p style={{
        color: "var(--text-muted)",
        fontSize: "12px",
        textAlign: "center",
        margin: 0,
        fontWeight: "500",
        textTransform: "uppercase",
        letterSpacing: "0.5px"
      }}>
        Connect
      </p>
    </motion.div>
  );
}

function InfoCard({ title, value, isLink = false, gridArea, accent = "neutral" }) {
  const getAccentColors = (accent) => {
    switch(accent) {
      case "primary": return { bg: "var(--bg-card)", border: "var(--accent-primary)" };
      case "secondary": return { bg: "var(--bg-card)", border: "var(--accent-secondary)" };
      case "warm": return { bg: "var(--bg-card-accent)", border: "var(--accent-warm)" };
      case "red": return { bg: "var(--accent-red)", border: "var(--accent-red)" };
      default: return { bg: "var(--bg-card)", border: "var(--border-subtle)" };
    }
  };

  const colors = getAccentColors(accent);

  return (
    <motion.div
      style={{
        gridArea: gridArea,
        padding: "32px",
        backgroundColor: colors.bg,
        borderRadius: "24px",
        border: `1px solid ${colors.border}`,
        boxShadow: "0 8px 32px var(--shadow-soft)",
        background: `var(--gradient-overlay), ${colors.bg}`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden"
      }}
      whileHover={{ 
        scale: 1.02,
        boxShadow: "0 12px 40px var(--shadow)"
      }}
    >
      <h4 style={{ 
        margin: "0 0 20px 0", 
        fontSize: "11px", 
        color: "var(--text-muted)", 
        textTransform: "uppercase",
        letterSpacing: "1.2px",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontWeight: "700"
      }}>
        {title}
      </h4>
      {isLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: "20px",
            color: "var(--text-primary)",
            textDecoration: "none",
            fontWeight: "600",
            fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            lineHeight: "1.3"
          }}
        >
          {value}
        </a>
      ) : (
        <p style={{ 
          margin: 0, 
          fontSize: "20px", 
          color: "var(--text-primary)",
          fontWeight: "600",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          lineHeight: "1.3"
        }}>
          {value}
        </p>
      )}
    </motion.div>
  );
}

// New sophisticated card components
function OverviewCard({ company }) {
  return (
    <motion.div
      style={{
        gridArea: "1 / 1 / 5 / 9",
        padding: "40px",
        backgroundColor: "var(--bg-card)",
        borderRadius: "24px",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 12px 48px var(--shadow)",
        background: "var(--gradient-overlay), var(--bg-card)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden"
      }}
      whileHover={{ 
        scale: 1.01,
        boxShadow: "0 16px 56px var(--shadow)"
      }}
    >
      <h2 style={{
        fontSize: "32px",
        fontWeight: "700",
        color: "var(--text-primary)",
        marginBottom: "16px",
        lineHeight: "1.2"
      }}>
        Company Overview
      </h2>
      
      <p style={{
        fontSize: "18px",
        color: "var(--text-secondary)",
        lineHeight: "1.6",
        marginBottom: "24px"
      }}>
        {company.description}
      </p>

      {company.detroitStory && company.detroitStory !== '[Detroit story coming soon]' && (
        <>
          <h3 style={{
            fontSize: "16px",
            fontWeight: "600",
            color: "var(--accent-primary)",
            textTransform: "uppercase",
            letterSpacing: "1px",
            marginBottom: "12px"
          }}>
            Detroit Connection
          </h3>
          <p style={{
            fontSize: "16px",
            color: "var(--text-muted)",
            lineHeight: "1.6",
            fontStyle: "italic"
          }}>
            {company.detroitStory}
          </p>
        </>
      )}
    </motion.div>
  );
}

function MetricsCard({ company }) {
  const metrics = [
    { label: "Industry Focus", value: (company.industry && company.industry[0]) || "Technology" },
    { label: "Stage", value: company.funding || "Early Stage" },
    { label: "Founded", value: company.founded || "Recently" }
  ];

  return (
    <motion.div
      style={{
        gridArea: "1 / 9 / 5 / 13",
        padding: "32px",
        backgroundColor: "var(--accent-red)",
        borderRadius: "24px",
        border: "1px solid var(--accent-red)",
        boxShadow: "0 12px 48px var(--shadow)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden"
      }}
      whileHover={{ 
        scale: 1.02,
        boxShadow: "0 16px 56px var(--shadow)"
      }}
    >
      <h3 style={{
        fontSize: "24px",
        fontWeight: "700",
        color: "var(--text-primary)",
        marginBottom: "24px"
      }}>
        Key Metrics
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {metrics.map((metric, index) => (
          <div key={index}>
            <p style={{
              fontSize: "11px",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "8px",
              fontWeight: "600"
            }}>
              {metric.label}
            </p>
            <p style={{
              fontSize: "18px",
              color: "var(--text-primary)",
              fontWeight: "600",
              margin: 0
            }}>
              {metric.value}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function CTACard({ company }) {
  return (
    <motion.div
      style={{
        gridArea: "7 / 1 / 9 / 13",
        padding: "32px",
        backgroundColor: "var(--accent-warm)",
        borderRadius: "24px",
        border: "1px solid var(--accent-warm)",
        boxShadow: "0 12px 48px var(--shadow)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        cursor: "pointer"
      }}
      whileHover={{ 
        scale: 1.02,
        boxShadow: "0 16px 56px var(--shadow)"
      }}
      whileTap={{ scale: 0.98 }}
    >
      <h3 style={{
        fontSize: "24px",
        fontWeight: "700",
        color: "var(--text-primary)",
        marginBottom: "16px"
      }}>
        What's Next
      </h3>
      
      <p style={{
        fontSize: "16px",
        color: "var(--text-secondary)",
        lineHeight: "1.5",
        marginBottom: "20px"
      }}>
        Ready to learn more about {company.name}? Connect with the team to explore partnerships and opportunities.
      </p>

      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <span style={{
          fontSize: "14px",
          color: "var(--text-primary)",
          fontWeight: "600",
          textTransform: "uppercase",
          letterSpacing: "1px"
        }}>
          Get in Touch
        </span>
        <span style={{
          fontSize: "20px",
          color: "var(--text-primary)"
        }}>
          →
        </span>
      </div>
    </motion.div>
  );
}
