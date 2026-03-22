import React from 'react';

const LoadingSplash = ({ message = "LOADING..." }) => {
    return (
        <div className="splash-container">
            <div className="splash-text">{message}</div>
        </div>
    );
};
export default LoadingSplash;
