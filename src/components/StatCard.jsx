import React from 'react';

const StatCard = ({ title, value, unit, icon, children, className = '' }) => {
    return (
        <div className={`card ${className}`}>
            <h3 className="card-title">
                {icon && <span>{icon}</span>}
                {title}
            </h3>
            <div className="card-value">
                {value}
                {unit && <span className="card-unit">{unit}</span>}
            </div>
            {children}
        </div>
    );
};
export default StatCard;
