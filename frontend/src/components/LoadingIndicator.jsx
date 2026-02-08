import React from 'react';

export default function LoadingIndicator() {
  return (
    <div className="loading-overlay" data-testid="loading-indicator">
      <div className="loading-spinner"></div>
      <p>Syncing with server...</p>
    </div>
  );
}
