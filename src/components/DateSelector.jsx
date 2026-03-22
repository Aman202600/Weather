import React from 'react';

const DateSelector = ({ date, setDate }) => {
    return (
        <div className="card date-selector" style={{ marginBottom: '1.5rem', width: 'fit-content' }}>
            <h3 className="card-title" style={{ margin: 0 }}>Select Date</h3>
            <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
            />
        </div>
    );
};
export default DateSelector;
