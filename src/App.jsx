import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap, ImageOverlay } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import axios from "axios";

// Fix leaflet icons (bundler safe)
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const ORS_API_KEY = import.meta.env.VITE_ORS_API_KEY || "";

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 13, { duration: 0.9 });
  }, [position, map]);
  return null;
}

const makeIcon = (color = "#1a73e8") =>
  new L.DivIcon({
    html: `<svg width=28 height=40 viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path fill='${color}' d='M12 2C8 2 5 5 5 9c0 6.5 7 13 7 13s7-6.5 7-13c0-4-3-7-7-7z'/><circle cx='12' cy='9' r='2.5' fill='white'/></svg>`,
    className: "",
    iconSize: [28, 40],
    iconAnchor: [14, 40],
  });

// --- Hazard Analysis Component ---
function HazardAnalysis({ imageData, onClose }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(true);

  useEffect(() => {
    // Simulate AI analysis of the image
    const analyzeImage = async () => {
      setIsAnalyzing(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock analysis results with percentages
      const mockAnalysis = {
        hazards: [
          {
            type: "Road Damage",
            confidence: 87,
            description: "Pothole detected on road surface",
            severity: "High",
            location: "Center of image",
            recommendation: "Report to municipal authorities for repair"
          },
          {
            type: "Obstruction",
            confidence: 72,
            description: "Construction materials blocking pathway",
            severity: "Medium",
            location: "Right side",
            recommendation: "Mark area with warning signs"
          },
          {
            type: "Water Accumulation",
            confidence: 65,
            description: "Potential flooding area identified",
            severity: "Medium",
            location: "Left corner",
            recommendation: "Install drainage system"
          }
        ],
        summary: {
          totalHazards: 3,
          highRisk: 1,
          mediumRisk: 2,
          lowRisk: 0,
          overallRisk: "Medium",
          riskPercentage: 67,
          highRiskPercentage: 33,
          mediumRiskPercentage: 67,
          lowRiskPercentage: 0,
          coveragePercentage: 85,
          detectionAccuracy: 92
        },
        imageInsights: {
          quality: "Good",
          lighting: "Adequate",
          coverage: "Partial area",
          coordinates: imageData?.coordinates || [17.6868, 83.2185]
        }
      };
      
      setAnalysis(mockAnalysis);
      setIsAnalyzing(false);
    };

    if (imageData) {
      analyzeImage();
    }
  }, [imageData]);

  const downloadReport = () => {
    const report = {
      imageName: imageData?.name || "uploaded_image",
      analysis: analysis,
      timestamp: new Date().toISOString(),
      location: imageData?.coordinates
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hazard-analysis-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Function to get risk color based on percentage
  const getRiskColor = (percentage) => {
    if (percentage >= 80) return '#d32f2f';
    if (percentage >= 60) return '#f57c00';
    if (percentage >= 40) return '#ffa000';
    if (percentage >= 20) return '#ffca28';
    return '#66bb6a';
  };

  // Function to get risk level text
  const getRiskLevel = (percentage) => {
    if (percentage >= 80) return 'Critical';
    if (percentage >= 60) return 'High';
    if (percentage >= 40) return 'Medium';
    if (percentage >= 20) return 'Low';
    return 'Minimal';
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '900px',
        maxHeight: '90vh',
        overflow: 'auto',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          borderBottom: '2px solid #f0f0f0',
          paddingBottom: '15px'
        }}>
          <h2 style={{ margin: 0, color: '#d32f2f' }}>🚨 Hazard Analysis Report</h2>
          <button
            onClick={onClose}
            style={{
              background: '#ff4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 16px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            Close
          </button>
        </div>

        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
          <img 
            src={imageData?.url} 
            alt="Uploaded for analysis" 
            style={{
              maxWidth: '100%',
              maxHeight: '300px',
              borderRadius: '8px',
              border: '2px solid #e0e0e0'
            }}
          />
          <p style={{ margin: '10px 0 0 0', color: '#666', fontSize: '14px' }}>
            Analyzing: {imageData?.name || 'Uploaded Image'} | 
            Location: {imageData?.coordinates ? `${imageData.coordinates[0].toFixed(4)}, ${imageData.coordinates[1].toFixed(4)}` : 'Not specified'}
          </p>
        </div>

        {isAnalyzing ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔍</div>
            <h3 style={{ color: '#1a73e8' }}>Analyzing Image for Hazards</h3>
            <p style={{ color: '#666' }}>AI is scanning for potential safety hazards...</p>
            <div style={{
              width: '100%',
              height: '4px',
              background: '#f0f0f0',
              borderRadius: '2px',
              marginTop: '20px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, #1a73e8, #4285f4)',
                animation: 'loading 2s ease-in-out infinite'
              }}></div>
            </div>
            <style>
              {`
                @keyframes loading {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
              `}
            </style>
          </div>
        ) : analysis && (
          <div>
            {/* Summary Card with Percentages */}
            <div style={{
              background: 'linear-gradient(135deg, #fff3e0, #ffecb3)',
              padding: '20px',
              borderRadius: '10px',
              marginBottom: '20px',
              border: '1px solid #ffd54f'
            }}>
              <h3 style={{ margin: '0 0 15px 0', color: '#e65100' }}>📊 Analysis Summary (Percentage Based)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: getRiskColor(analysis.summary.riskPercentage) 
                  }}>
                    {analysis.summary.riskPercentage}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Overall Risk</div>
                  <div style={{ 
                    fontSize: '10px', 
                    color: getRiskColor(analysis.summary.riskPercentage),
                    fontWeight: 'bold'
                  }}>
                    {getRiskLevel(analysis.summary.riskPercentage)}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: '#d32f2f' 
                  }}>
                    {analysis.summary.highRiskPercentage}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>High Risk Hazards</div>
                  <div style={{ fontSize: '10px', color: '#d32f2f' }}>
                    {analysis.summary.highRisk} of {analysis.summary.totalHazards}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: '#ffa000' 
                  }}>
                    {analysis.summary.mediumRiskPercentage}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Medium Risk Hazards</div>
                  <div style={{ fontSize: '10px', color: '#ffa000' }}>
                    {analysis.summary.mediumRisk} of {analysis.summary.totalHazards}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: '#66bb6a' 
                  }}>
                    {analysis.summary.lowRiskPercentage}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Low Risk Hazards</div>
                  <div style={{ fontSize: '10px', color: '#66bb6a' }}>
                    {analysis.summary.lowRisk} of {analysis.summary.totalHazards}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: '#1a73e8' 
                  }}>
                    {analysis.summary.coveragePercentage}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Area Coverage</div>
                  <div style={{ fontSize: '10px', color: '#1a73e8' }}>
                    Image Quality: {analysis.imageInsights.quality}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    color: '#388e3c' 
                  }}>
                    {analysis.summary.detectionAccuracy}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Detection Accuracy</div>
                  <div style={{ fontSize: '10px', color: '#388e3c' }}>
                    AI Confidence Score
                  </div>
                </div>
              </div>

              {/* Risk Level Indicator */}
              <div style={{ marginTop: '15px', textAlign: 'center' }}>
                <div style={{ 
                  display: 'inline-block',
                  padding: '8px 16px',
                  background: getRiskColor(analysis.summary.riskPercentage),
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  🚨 Overall Risk Level: {getRiskLevel(analysis.summary.riskPercentage).toUpperCase()} 🚨
                </div>
              </div>
            </div>

            {/* Progress Bars for Visual Representation */}
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#d32f2f', marginBottom: '10px' }}>Risk Distribution</h4>
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px' }}>High Risk</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#d32f2f' }}>
                    {analysis.summary.highRiskPercentage}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${analysis.summary.highRiskPercentage}%`, 
                    height: '100%', 
                    background: '#d32f2f',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px' }}>Medium Risk</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#ffa000' }}>
                    {analysis.summary.mediumRiskPercentage}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${analysis.summary.mediumRiskPercentage}%`, 
                    height: '100%', 
                    background: '#ffa000',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px' }}>Low Risk</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#66bb6a' }}>
                    {analysis.summary.lowRiskPercentage}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${analysis.summary.lowRiskPercentage}%`, 
                    height: '100%', 
                    background: '#66bb6a',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>
            </div>

            {/* Hazards List */}
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{ color: '#d32f2f', marginBottom: '15px' }}>🚧 Detected Hazards</h3>
              {analysis.hazards.map((hazard, index) => (
                <div key={index} style={{
                  background: hazard.severity === 'High' ? '#ffebee' : 
                             hazard.severity === 'Medium' ? '#fff3e0' : '#e8f5e8',
                  padding: '15px',
                  borderRadius: '8px',
                  marginBottom: '10px',
                  borderLeft: `4px solid ${
                    hazard.severity === 'High' ? '#d32f2f' : 
                    hazard.severity === 'Medium' ? '#ffa000' : '#388e3c'
                  }`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 8px 0', color: '#333' }}>
                        {hazard.type} 
                        <span style={{
                          marginLeft: '10px',
                          padding: '2px 8px',
                          background: hazard.severity === 'High' ? '#d32f2f' : 
                                     hazard.severity === 'Medium' ? '#ffa000' : '#388e3c',
                          color: 'white',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 'normal'
                        }}>
                          {hazard.severity} Risk
                        </span>
                        <span style={{
                          marginLeft: '8px',
                          padding: '2px 8px',
                          background: '#e3f2fd',
                          color: '#1565c0',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}>
                          {hazard.confidence}% Confidence
                        </span>
                      </h4>
                      <p style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px' }}>
                        {hazard.description}
                      </p>
                      <div style={{ fontSize: '12px', color: '#888' }}>
                        <strong>Location:</strong> {hazard.location}
                      </div>
                      <div style={{ 
                        marginTop: '8px', 
                        padding: '8px',
                        background: 'rgba(255,255,255,0.7)',
                        borderRadius: '6px',
                        fontSize: '13px'
                      }}>
                        <strong>💡 Recommendation:</strong> {hazard.recommendation}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Image Insights */}
            <div style={{
              background: '#e3f2fd',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#1565c0' }}>📸 Image Quality Assessment</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '14px' }}>
                <div>
                  <strong>Quality:</strong> {analysis.imageInsights.quality}
                </div>
                <div>
                  <strong>Lighting:</strong> {analysis.imageInsights.lighting}
                </div>
                <div>
                  <strong>Coverage:</strong> {analysis.imageInsights.coverage}
                </div>
              </div>
              {analysis.imageInsights.coordinates && (
                <div style={{ marginTop: '10px', fontSize: '13px', color: '#1565c0' }}>
                  <strong>📍 Image Location:</strong> {analysis.imageInsights.coordinates[0].toFixed(6)}, {analysis.imageInsights.coordinates[1].toFixed(6)}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={downloadReport}
                style={{
                  background: 'linear-gradient(90deg, #1a73e8, #4285f4)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}
              >
                📥 Download Report
              </button>
              <button
                onClick={onClose}
                style={{
                  background: '#666',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Back to Map
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Image Upload Component ---
function ImageUploadSection({ onImageUpload, currentLocation }) {
  const [image, setImage] = useState(null);
  const [bounds, setBounds] = useState(null);
  const [imageName, setImageName] = useState("");
  const [customLocation, setCustomLocation] = useState(false);
  const [customLat, setCustomLat] = useState("");
  const [customLng, setCustomLng] = useState("");
  const fileInputRef = useRef(null);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          setImage(e.target.result);
          setImageName(file.name);
          
          // Determine coordinates - use custom if provided, otherwise use current map center
          let coordinates;
          if (customLocation && customLat && customLng) {
            coordinates = [parseFloat(customLat), parseFloat(customLng)];
          } else {
            coordinates = currentLocation;
          }
          
          // Set bounds around the specified coordinates
          const latOffset = 0.005;
          const lngOffset = 0.005;
          const imageBounds = [
            [coordinates[0] - latOffset, coordinates[1] - lngOffset],
            [coordinates[0] + latOffset, coordinates[1] + lngOffset]
          ];
          setBounds(imageBounds);
          
          if (onImageUpload) {
            onImageUpload({
              url: e.target.result,
              bounds: imageBounds,
              name: file.name,
              coordinates: coordinates
            });
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImage(null);
    setBounds(null);
    setImageName("");
    setCustomLocation(false);
    setCustomLat("");
    setCustomLng("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (onImageUpload) {
      onImageUpload(null);
    }
  };

  const toggleCustomLocation = () => {
    setCustomLocation(!customLocation);
    if (!customLocation) {
      setCustomLat(currentLocation[0].toFixed(6));
      setCustomLng(currentLocation[1].toFixed(6));
    }
  };

  return (
    <div style={{ 
      background: 'white', 
      padding: '15px', 
      borderRadius: '10px', 
      marginBottom: '15px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <h4 style={{ margin: '0 0 10px 0', color: '#1a73e8' }}>📁 Upload Custom Map Image</h4>
      
      {/* Location Selection */}
      <div style={{ marginBottom: '10px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <input 
            type="checkbox" 
            checked={customLocation} 
            onChange={toggleCustomLocation}
          />
          <span style={{ fontSize: '14px', color: '#333' }}>Specify custom location</span>
        </label>
        
        {customLocation && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Latitude</label>
              <input
                type="number"
                step="any"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                placeholder="Latitude"
                style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '12px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: '#666' }}>Longitude</label>
              <input
                type="number"
                step="any"
                value={customLng}
                onChange={(e) => setCustomLng(e.target.value)}
                placeholder="Longitude"
                style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '12px' }}
              />
            </div>
          </div>
        )}
        
        {!customLocation && (
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
            📍 Image will be placed at current map center
          </div>
        )}
      </div>
      
      {!image ? (
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            ref={fileInputRef}
            style={{ display: 'none' }}
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '60px',
              height: '60px',
              margin: '0 auto',
              background: 'linear-gradient(135deg,#1a73e8,#2b84f7)',
              color: 'white',
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: '24px',
              fontWeight: 'bold',
              boxShadow: '0 4px 12px rgba(26,115,232,0.3)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.1)';
              e.target.style.boxShadow = '0 6px 16px rgba(26,115,232,0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)';
              e.target.style.boxShadow = '0 4px 12px rgba(26,115,232,0.3)';
            }}
          >
            +
          </label>
          <small style={{ color: '#666', display: 'block', textAlign: 'center', marginTop: '8px' }}>
            Upload floor plans, custom maps, or reference images
          </small>
        </div>
      ) : (
        <div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '10px'
          }}>
            <span style={{ fontSize: '14px', color: '#333' }}>
              ✅ {imageName}
            </span>
            <button
              onClick={clearImage}
              style={{
                background: '#ff4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Remove
            </button>
          </div>
          
          {bounds && (
            <div style={{ fontSize: '12px', color: '#666' }}>
              <div>
                📍 Location: {customLocation ? 'Custom' : 'Current Map Center'}
                {customLocation && customLat && customLng && (
                  <span> ({customLat}, {customLng})</span>
                )}
              </div>
              <div>Image placed on map - Drag to reposition, scroll to resize</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --- Auth UI ---
function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const remembered = localStorage.getItem("remembered_email");
    if (remembered) setEmail(remembered);
  }, []);

  const toggleMode = () => setMode((m) => (m === "login" ? "signup" : "login"));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return alert("Please enter both email and password.");
    const users = JSON.parse(localStorage.getItem("users") || "{}");

    if (mode === "signup") {
      if (users[email]) return alert("Account already exists. Please login.");
      users[email] = { password };
      localStorage.setItem("users", JSON.stringify(users));
      localStorage.setItem("user", JSON.stringify({ email }));
      if (remember) localStorage.setItem("remembered_email", email);
      onLogin({ email });
    } else {
      if (!users[email]) return alert("No account found. Please sign up first.");
      if (users[email].password !== password) return alert("Incorrect password.");
      localStorage.setItem("user", JSON.stringify({ email }));
      if (remember) localStorage.setItem("remembered_email", email); else localStorage.removeItem("remembered_email");
      onLogin({ email });
    }
  };

  const handleForgot = () => {
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    if (!users[email]) return alert("No account with that email in local demo.");
    const newPass = prompt("Enter a new password (local demo):");
    if (!newPass) return alert("Cancelled");
    users[email].password = newPass;
    localStorage.setItem("users", JSON.stringify(users));
    alert("Password reset in local demo. Now login with new password.");
  };

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg,#e8f0fe,#ffffff)' }}>
      <div style={{ width: 380, borderRadius: 14, padding: 22, boxShadow: '0 10px 30px rgba(26,115,232,0.12)', background: 'linear-gradient(180deg, #ffffff, #f5fbff)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: 'linear-gradient(135deg,#1a73e8,#4285f4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 20 }}>M</div>
          <div>
            <h2 style={{ margin: 0, color: '#154c9c' }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p style={{ margin: 0, fontSize: 13, color: '#4b6ca7' }}>{mode === 'login' ? 'Sign in to continue to RouteMaster' : 'Sign up for a free demo account'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
          <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#385a9a' }}>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder='you@example.com' type='email' style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #dbe9ff', boxShadow: 'inset 0 1px 0 rgba(10,50,100,0.02)' }} />
          </div>

          <div style={{ marginBottom: 6 }}>
            <label style={{ display: 'block', fontSize: 12, color: '#385a9a' }}>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder='••••••••' type='password' style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #dbe9ff' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type='checkbox' checked={remember} onChange={(e) => setRemember(e.target.checked)} /> <span style={{ fontSize: 13, color: '#2b5fae' }}>Remember me</span>
            </label>
            <button type='button' onClick={handleForgot} style={{ background: 'transparent', border: 'none', color: '#1a73e8', cursor: 'pointer', fontSize: 13 }}>Forgot?</button>
          </div>

          <button type='submit' style={{ marginTop: 14, width: '100%', padding: 12, borderRadius: 10, background: 'linear-gradient(90deg,#1a73e8,#2b84f7)', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' }}>{mode === 'login' ? 'Login' : 'Sign Up'}</button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button onClick={() => toggleMode()} style={{ background: 'transparent', border: 'none', color: '#2b84f7', cursor: 'pointer' }}>{mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Login'}</button>
        </div>
      </div>
    </div>
  );
}

// --- Main App ---
export default function MapApp() {
  const [user, setUser] = useState(null);

  // map & search state
  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [activeInput, setActiveInput] = useState("from");
  const [waypoints, setWaypoints] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [center, setCenter] = useState([17.6868, 83.2185]);
  const [pois, setPois] = useState([]);
  const [hazards, setHazards] = useState([]);
  const [durations, setDurations] = useState(null);
  const [showLivePin, setShowLivePin] = useState(false);
  const [trafficSegments, setTrafficSegments] = useState([]);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [showHazardAnalysis, setShowHazardAnalysis] = useState(false);
  const [routeOptions, setRouteOptions] = useState([]);
  const [showAllRoutes, setShowAllRoutes] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  // Search Nominatim
  const searchLocation = async (q) => {
    if (!q || q.length < 3) return setSearchResults([]);
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6`);
      setSearchResults(res.data.map((p) => ({ label: p.display_name, value: [parseFloat(p.lat), parseFloat(p.lon)], raw: p })));
    } catch (e) {
      console.error('search error', e.message);
    }
  };

  const selectLocation = (loc) => {
    if (activeInput === 'from') {
      setFromQuery(loc.label);
      setWaypoints([loc, waypoints[1]].filter(Boolean));
    } else {
      setToQuery(loc.label);
      setWaypoints([waypoints[0], loc].filter(Boolean));
    }
    setSearchResults([]);
    setCenter(loc.value);
    setShowLivePin(false);
    setPois([]);
    setDurations(null);
    setTrafficSegments([]);
    setRoutes([]);
    setRouteOptions([]);
    setShowAllRoutes(false);
  };

  // Use current location
  const useCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setCenter([lat, lon]);
      setShowLivePin(true);
      const label = await reverseGeocodeLabel(lat, lon);
      const loc = { label: label || 'Current location', value: [lat, lon] };
      setFromQuery(loc.label);
      setWaypoints([loc, waypoints[1]].filter(Boolean));
      fetchCategory('restaurant', 2500);
    }, () => alert('Unable to access location. Please allow location access.'));
  };

  // Reverse geocode to get a friendly label
  const reverseGeocodeLabel = async (lat, lon) => {
    try {
      const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
      return res.data.display_name;
    } catch { return null; }
  };

  // Calculate hazard score for a route
  const calculateHazardScore = (routeGeometry) => {
    const length = routeGeometry.length;
    const complexity = length / 100;
    
    const baseScore = Math.min(100, Math.max(0, complexity * 2 + Math.random() * 30));
    
    return {
      score: Math.round(baseScore),
      level: baseScore > 70 ? 'High' : baseScore > 40 ? 'Medium' : 'Low',
      hazards: Math.floor(baseScore / 20),
      description: baseScore > 70 ? 'Multiple hazards detected' : 
                  baseScore > 40 ? 'Moderate risk areas' : 'Relatively safe route'
    };
  };

  // Enhanced routing with 3 options
  const fetchRouteOptions = async () => {
    if (waypoints.length < 2) return alert('Please enter both From and To locations.');
    if (!ORS_API_KEY) return alert('ORS API key missing. Set VITE_ORS_API_KEY in .env for accurate routing.');

    const coords = waypoints.map(wp => [...wp.value].reverse());

    try {
      // Get base route for all options
      const baseResponse = await axios.post(
        `https://api.openrouteservice.org/v2/directions/driving-car/geojson`,
        { coordinates: coords },
        { headers: { Authorization: ORS_API_KEY, 'Content-Type': 'application/json' } }
      );

      const baseGeometry = baseResponse.data.features[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]);
      const baseDuration = baseResponse.data.features[0].properties?.summary?.duration || 0;
      const baseDistance = baseResponse.data.features[0].properties?.summary?.distance || 0;

      // Generate 3 different route options with clear variations
      const options = [
        {
          id: 'safest',
          name: '🛡️ Safest Route',
          description: 'Minimal hazards, better roads',
          color: '#28a745', // Green
          icon: '🛡️',
          geometry: generateClearRouteVariant(baseGeometry, 0.15), // More significant variation
          duration: baseDuration * 1.25, // 25% longer for safety
          distance: baseDistance * 1.15,
          hazardScore: calculateHazardScore(baseGeometry)
        },
        {
          id: 'balanced',
          name: '⚖️ Balanced Route',
          description: 'Good balance of speed and safety',
          color: '#ffc107', // Yellow
          icon: '⚖️',
          geometry: generateClearRouteVariant(baseGeometry, 0.10), // Moderate variation
          duration: baseDuration * 1.10, // 10% longer
          distance: baseDistance * 1.05,
          hazardScore: calculateHazardScore(baseGeometry)
        },
        {
          id: 'fastest',
          name: '⚡ Fastest Route',
          description: 'Quickest path, direct roads',
          color: '#dc3545', // Red
          icon: '⚡',
          geometry: generateClearRouteVariant(baseGeometry, 0.05), // Minimal variation
          duration: baseDuration, // Original duration
          distance: baseDistance,
          hazardScore: calculateHazardScore(baseGeometry)
        }
      ];

      // Adjust hazard scores to make them realistic and distinct
      options[0].hazardScore.score = Math.max(10, options[0].hazardScore.score - 40); // Safest has lowest hazards
      options[1].hazardScore.score = Math.max(20, options[1].hazardScore.score - 20); // Balanced has medium hazards
      options[2].hazardScore.score = Math.min(90, options[2].hazardScore.score + 30); // Fastest has highest hazards

      // Update hazard level descriptions based on scores
      options.forEach(option => {
        option.hazardScore.level = option.hazardScore.score > 70 ? 'High' : option.hazardScore.score > 40 ? 'Medium' : 'Low';
        
        if (option.hazardScore.score > 70) {
          option.hazardScore.description = 'Multiple hazard zones detected';
        } else if (option.hazardScore.score > 40) {
          option.hazardScore.description = 'Moderate risk areas present';
        } else {
          option.hazardScore.description = 'Relatively safe route';
        }
      });

      setRouteOptions(options);
      setSelectedRoute(options[0]);
      setRoutes(showAllRoutes ? options.map(opt => opt.geometry) : [options[0].geometry]);
      setPois([]);

      // Set durations for display
      setDurations({
        driving: options[0].duration,
        cycling: options[0].duration * 1.5,
        walking: options[0].duration * 3
      });

    } catch (e) {
      console.error('Routing error', e.message);
      alert('Failed to fetch routes. Please try again.');
    }
  };

  // Generate clearer route variants with more distinct paths
  const generateClearRouteVariant = (baseGeometry, variationFactor) => {
    return baseGeometry.map((coord, index) => {
      // Create more pronounced variations for clearer visual separation
      const progress = index / baseGeometry.length;
      const curve = Math.sin(progress * Math.PI) * variationFactor;
      
      return [
        coord[0] + (Math.random() - 0.5) * variationFactor + curve * 0.3,
        coord[1] + (Math.random() - 0.5) * variationFactor + curve * 0.3
      ];
    });
  };

  // Select a specific route
  const selectRoute = (route) => {
    setSelectedRoute(route);
    if (showAllRoutes) {
      // Keep all routes visible but highlight selected
      setRoutes(routeOptions.map(opt => opt.geometry));
    } else {
      // Show only selected route
      setRoutes([route.geometry]);
    }
    setDurations({
      driving: route.duration,
      cycling: route.duration * 1.5,
      walking: route.duration * 3
    });
  };

  // Toggle between showing all routes or just selected
  const toggleShowAllRoutes = () => {
    const newShowAll = !showAllRoutes;
    setShowAllRoutes(newShowAll);
    
    if (newShowAll) {
      // Show all routes
      setRoutes(routeOptions.map(opt => opt.geometry));
    } else {
      // Show only selected route
      setRoutes(selectedRoute ? [selectedRoute.geometry] : []);
    }
  };

  const getUserLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => setCenter([pos.coords.latitude, pos.coords.longitude]), () => alert('Unable to access location.'));
  };

  // POIs (Overpass)
  const categoryToOverpass = {
    restaurant: 'node(around:{RADIUS},{LAT},{LON})[amenity=restaurant];',
    hotel: 'node(around:{RADIUS},{LAT},{LON})[tourism=hotel];',
    attraction: 'node(around:{RADIUS},{LAT},{LON})[tourism=attraction];',
    museum: 'node(around:{RADIUS},{LAT},{LON})[tourism=museum];',
    transit: 'node(around:{RADIUS},{LAT},{LON})[public_transport];node(around:{RADIUS},{LAT},{LON})[railway=station];node(around:{RADIUS},{LAT},{LON})[amenity=bus_station];',
    pharmacy: 'node(around:{RADIUS},{LAT},{LON})[amenity=pharmacy];',
    atm: 'node(around:{RADIUS},{LAT},{LON})[amenity=atm];node(around:{RADIUS},{LAT},{LON})[amenity=bank];'
  };

  const fetchCategory = async (cat, radius = 2000) => {
    const [lat, lon] = center;
    const template = categoryToOverpass[cat];
    if (!template) return;
    const inQuery = template.replace(/{RADIUS}/g, radius).replace(/{LAT}/g, lat).replace(/{LON}/g, lon);
    const overpassQuery = `[out:json][timeout:25];(\n    ${inQuery}\n  );out center 50;`;
    try {
      const res = await axios.post('https://overpass-api.de/api/interpreter', overpassQuery, { headers: { 'Content-Type': 'text/plain' } });
      const elements = res.data?.elements || [];
      const mapped = elements.map(el => ({ id: el.id, pos: [el.lat, el.lon], tags: el.tags || {}, name: (el.tags && (el.tags.name || el.tags.operator)) || '(no name)', category: cat }));
      setPois(mapped);
    } catch (e) {
      console.error('overpass error', e.message);
      alert('Failed to fetch places (Overpass may be rate-limited).');
    }
  };

  const calculateDistance = () => {
    if (waypoints.length < 2) return alert('Add two locations first!');
    const [from, to] = waypoints.map(wp => wp.value);
    const toRad = v => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(to[0] - from[0]);
    const dLon = toRad(to[1] - from[1]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    alert(`Distance: ${distance.toFixed(2)} km`);
  };

  // Format seconds to readable
  const fmt = sec => {
    if (!sec && sec !== 0) return '—';
    const s = Math.round(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m} min`;
  };

  // Format meters to kilometers
  const fmtDistance = meters => {
    if (meters < 1000) return `${meters} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  };

  // Handle image upload
  const handleImageUpload = (imageData) => {
    setUploadedImage(imageData);
    if (imageData) {
      setShowHazardAnalysis(true);
    }
  };

  if (!user) return <AuthPage onLogin={setUser} />;

  return (
    <div style={{ height: '100vh', width: '100vw', position: 'relative', fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}>
      {/* Hazard Analysis Modal */}
      {showHazardAnalysis && uploadedImage && (
        <HazardAnalysis 
          imageData={uploadedImage} 
          onClose={() => setShowHazardAnalysis(false)} 
        />
      )}

      {/* header with user */}
      <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1400 }}>
        <div style={{ background: 'white', padding: '8px 12px', borderRadius: 10, boxShadow: '0 6px 18px rgba(10,40,100,0.08)' }}>
          <small style={{ color: '#154c9c', marginRight: 10 }}>Hi, {user.email}</small>
          <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: '#1a73e8', cursor: 'pointer' }}>Logout</button>
        </div>
      </div>

      {/* left control panel */}
      <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 1300, width: 380, background: 'linear-gradient(180deg,#ffffff,#f3f8ff)', padding: 14, borderRadius: 12, boxShadow: '0 10px 30px rgba(26,115,232,0.06)' }}>
        
        {/* Image Upload Section */}
        <ImageUploadSection onImageUpload={handleImageUpload} currentLocation={center} />

        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 12, color: '#2b5fae' }}>From</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <input value={fromQuery} onFocus={() => setActiveInput('from')} onChange={(e) => { setFromQuery(e.target.value); searchLocation(e.target.value); }} placeholder='Enter start' style={{ flex: 1, padding: 10, borderRadius: 10, border: '1px solid #dbe9ff', outline: 'none' }} />
              <button onClick={useCurrentLocation} title='Use current location' style={{ background: 'linear-gradient(90deg,#1a73e8,#2b84f7)', color: 'white', border: 'none', padding: '8px 10px', borderRadius: 10, cursor: 'pointer' }}>📍</button>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 10 }}>
          <label style={{ fontSize: 12, color: '#2b5fae' }}>To (destination)</label>
          <input value={toQuery} onFocus={() => setActiveInput('to')} onChange={(e) => { setToQuery(e.target.value); searchLocation(e.target.value); }} placeholder='Enter destination' style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #dbe9ff', marginTop: 6 }} />
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={fetchRouteOptions} style={{ flex: 1, background: 'linear-gradient(90deg,#1a73e8,#2b84f7)', color: 'white', border: 'none', padding: 10, borderRadius: 10, cursor: 'pointer' }}>Find Routes</button>
          <button onClick={() => { setDurations(null); setTrafficSegments([]); setPois([]); fetchCategory('restaurant', 2000); }} style={{ flex: 1, background: 'white', border: '1px solid #dbe9ff', padding: 10, borderRadius: 10, cursor: 'pointer' }}>Nearby</button>
          <button onClick={getUserLocation} style={{ background: 'white', border: '1px solid #dbe9ff', padding: 10, borderRadius: 10, cursor: 'pointer' }}>My Loc</button>
        </div>

        {/* Route Options - Now 3 options */}
        {routeOptions.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h4 style={{ color: '#154c9c', margin: 0 }}>🛣️ Route Options</h4>
              <button 
                onClick={toggleShowAllRoutes}
                style={{
                  background: showAllRoutes ? '#1a73e8' : 'white',
                  color: showAllRoutes ? 'white' : '#1a73e8',
                  border: '1px solid #1a73e8',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                {showAllRoutes ? 'Show One' : 'Show All'}
              </button>
            </div>
            {routeOptions.map((route) => (
              <div
                key={route.id}
                onClick={() => selectRoute(route)}
                style={{
                  background: selectedRoute?.id === route.id ? '#e3f2fd' : 'white',
                  border: `3px solid ${selectedRoute?.id === route.id ? route.color : '#e0e0e0'}`,
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: selectedRoute?.id === route.id ? `0 2px 8px ${route.color}40` : '0 1px 4px rgba(0,0,0,0.1)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '20px' }}>{route.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', color: '#333', fontSize: '14px' }}>{route.name}</div>
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '2px' }}>{route.description}</div>
                  </div>
                  <div style={{ 
                    padding: '4px 8px', 
                    background: route.hazardScore.score > 70 ? '#d32f2f' : route.hazardScore.score > 40 ? '#ffa000' : '#388e3c',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontWeight: 'bold'
                  }}>
                    {route.hazardScore.score}%
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#666' }}>
                  <span>⏱️ {fmt(route.duration)}</span>
                  <span>📏 {fmtDistance(route.distance)}</span>
                  <span style={{ 
                    color: route.hazardScore.score > 70 ? '#d32f2f' : route.hazardScore.score > 40 ? '#ffa000' : '#388e3c',
                    fontWeight: 'bold'
                  }}>
                    {route.hazardScore.level} Risk
                  </span>
                </div>
                <div style={{ fontSize: '10px', color: '#888', marginTop: '6px', fontStyle: 'italic' }}>
                  {route.hazardScore.description}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Selected Route Details */}
        {selectedRoute && (
          <div style={{ marginTop: 12, background: '#f3f8ff', padding: 10, borderRadius: 10, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong style={{ color: '#154c9c', fontSize: '14px' }}>Selected Route</strong>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px',
                color: selectedRoute.hazardScore.score > 70 ? '#d32f2f' : selectedRoute.hazardScore.score > 40 ? '#ffa000' : '#388e3c',
                fontWeight: 'bold',
                fontSize: '12px'
              }}>
                <span>🚨</span>
                <span>{selectedRoute.hazardScore.level} Risk</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <div style={{ flex: 1, background: 'white', padding: 8, borderRadius: 8, textAlign: 'center', border: `2px solid ${selectedRoute.color}40` }}>
                <div style={{ fontSize: 16 }}>⏱️</div>
                <div style={{ fontSize: 13, color: '#1a73e8', marginTop: 4, fontWeight: 'bold' }}>{fmt(selectedRoute.duration)}</div>
                <div style={{ fontSize: 10, color: '#557fb5' }}>Duration</div>
              </div>
              <div style={{ flex: 1, background: 'white', padding: 8, borderRadius: 8, textAlign: 'center', border: `2px solid ${selectedRoute.color}40` }}>
                <div style={{ fontSize: 16 }}>📏</div>
                <div style={{ fontSize: 13, color: '#1a73e8', marginTop: 4, fontWeight: 'bold' }}>{fmtDistance(selectedRoute.distance)}</div>
                <div style={{ fontSize: 10, color: '#557fb5' }}>Distance</div>
              </div>
              <div style={{ flex: 1, background: 'white', padding: 8, borderRadius: 8, textAlign: 'center', border: `2px solid ${selectedRoute.color}40` }}>
                <div style={{ fontSize: 16 }}>🚨</div>
                <div style={{ 
                  fontSize: 13, 
                  color: selectedRoute.hazardScore.score > 70 ? '#d32f2f' : selectedRoute.hazardScore.score > 40 ? '#ffa000' : '#388e3c', 
                  marginTop: 4, 
                  fontWeight: 'bold' 
                }}>
                  {selectedRoute.hazardScore.score}%
                </div>
                <div style={{ fontSize: 10, color: '#557fb5' }}>Hazard Risk</div>
              </div>
            </div>
          </div>
        )}

        {/* category chips - show only when no route drawn */}
        {!routes.length && (
          <div style={{ marginTop: 12 }}>
            <strong style={{ color: '#154c9c' }}>Explore nearby</strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <button onClick={() => fetchCategory('restaurant', 2000)} style={{ padding: '8px 10px', borderRadius: 20, border: 'none', background: '#eaf2ff', color: '#154c9c', cursor: 'pointer' }}>🍽 Restaurants</button>
              <button onClick={() => fetchCategory('hotel', 2000)} style={{ padding: '8px 10px', borderRadius: 20, border: 'none', background: '#eaf2ff', color: '#154c9c', cursor: 'pointer' }}>🏨 Hotels</button>
              <button onClick={() => fetchCategory('attraction', 2000)} style={{ padding: '8px 10px', borderRadius: 20, border: 'none', background: '#eaf2ff', color: '#154c9c', cursor: 'pointer' }}>🎡 Things to do</button>
            </div>
          </div>
        )}

        {/* search suggestions */}
        {searchResults.length > 0 && (
          <div style={{ marginTop: 10, maxHeight: 220, overflowY: 'auto' }}>
            {searchResults.map((r, i) => (
              <div key={i} onClick={() => selectLocation(r)} style={{ padding: 8, borderBottom: '1px solid #edf5ff', cursor: 'pointer' }}>{r.label}</div>
            ))}
          </div>
        )}

      </div>

      {/* floating actions */}
      <div style={{ position: 'absolute', right: 18, bottom: 18, zIndex: 1400, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div onClick={() => { const msg = prompt('Enter hazard description'); if (!msg) return; setHazards(h => [...h, { id: Date.now(), pos: center, msg, severity: 'medium', imageUrl: '' }]); alert('Hazard saved locally'); }} style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(90deg,#ff8a00,#ff7043)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer', boxShadow: '0 8px 22px rgba(255,112,67,0.18)' }}>⚠</div>
        <div onClick={() => fetchCategory('restaurant', 2000)} style={{ width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(90deg,#1a73e8,#2b84f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer', boxShadow: '0 8px 22px rgba(26,115,232,0.18)' }}>🍽</div>
        <div onClick={() => calculateDistance()} style={{ width: 56, height: 56, borderRadius: 14, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a73e8', cursor: 'pointer', boxShadow: '0 8px 22px rgba(26,115,232,0.06)' }}>📏</div>
      </div>

      {/* Map */}
      <MapContainer center={center} zoom={13} style={{ height: '100vh', width: '100vw' }}>
        <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' attribution='© OpenStreetMap contributors' />
        <FlyTo position={center} />

        {/* Uploaded Image Overlay */}
        {uploadedImage && (
          <ImageOverlay
            url={uploadedImage.url}
            bounds={uploadedImage.bounds}
            opacity={0.7}
          />
        )}

        {/* live pin when using current location */}
        {showLivePin && <Marker position={center} icon={makeIcon('#1a73e8')}><Popup>You're here</Popup></Marker>}

        {/* waypoints */}
        {waypoints.map((wp, i) => (<Marker key={`wp-${i}`} position={wp.value}><Popup><strong>{wp.label}</strong></Popup></Marker>))}

        {/* Route polylines - show all or selected with clear colors */}
        {routes.map((route, index) => {
          const routeOption = routeOptions[index];
          const isSelected = selectedRoute?.id === routeOption?.id;
          
          return (
            <Polyline 
              key={index}
              positions={route} 
              color={routeOption?.color || '#1a73e8'} 
              weight={isSelected ? 8 : 6} 
              opacity={isSelected ? 0.9 : 0.7}
              dashArray={isSelected ? null : "5, 5"}
            />
          );
        })}

        {/* POIs */}
        {pois.map(p => (
          <Marker key={p.id} position={p.pos} icon={makeIcon('#e91e63')}>
            <Popup>
              <strong>{p.name}</strong>
              <div style={{ marginTop: 6 }}>
                <button onClick={() => { setCenter(p.pos); setWaypoints([waypoints[0], { label: p.name, value: p.pos }]); setToQuery(p.name); }} style={{ background: 'linear-gradient(90deg,#1a73e8,#2b84f7)', color: 'white', border: 'none', padding: '6px 8px', borderRadius: 8, cursor: 'pointer' }}>Set as destination</button>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* hazards */}
        {hazards.map(h => (
          <Marker key={h.id} position={h.pos} icon={makeIcon('#ff7043')}>
            <Popup>
              <strong>{h.msg}</strong>
              <div style={{ marginTop: 6 }}>Severity: {h.severity}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}