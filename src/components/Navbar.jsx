import React from 'react';

const Navbar = ({ locationName, activeTab, onTabChange }) => {
    return (
        <nav className="navbar">
            <div className="nav-brand">
                <div className="brand-name">ATMO//SPHERE</div>
                <div className="brand-location">
                    <div className="live-dot"></div>
                    {locationName}
                </div>
            </div>
            <div className="nav-tabs">
                <button 
                    className={`nav-tab ${activeTab === 'CURRENT' ? 'active' : ''}`}
                    onClick={() => onTabChange('CURRENT')}
                >
                    CURRENT WEATHER
                </button>
                <button 
                    className={`nav-tab ${activeTab === 'HISTORICAL' ? 'active' : ''}`}
                    onClick={() => onTabChange('HISTORICAL')}
                >
                    HISTORICAL ANALYSIS
                </button>
            </div>
        </nav>
    );
};
export default Navbar;
