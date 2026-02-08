import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const priorityColors = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#22c55e'
};

const categoryIcons = {
  bug: '🐛',
  feature: '✨',
  enhancement: '🔧'
};

function AttachmentPreview({ attachment, onClick }) {
  const { type, url, name, category } = attachment;
  
  const isImage = type?.startsWith('image/') || category === 'image';
  const isVideo = type?.startsWith('video/') || category === 'video';
  const isAudio = type?.startsWith('audio/') || category === 'audio';
  const isPdf = type === 'application/pdf' || category === 'pdf';
  
  if (isImage) {
    return (
      <div className="attachment-preview-item image" onClick={onClick}>
        <img src={url} alt={name} />
        <div className="attachment-overlay">
          <span>🔍</span>
        </div>
      </div>
    );
  }
  
  if (isVideo) {
    return (
      <div className="attachment-preview-item video" onClick={onClick}>
        <video src={url} muted />
        <div className="attachment-overlay">
          <span>▶️</span>
        </div>
        <span className="file-type-badge">VIDEO</span>
      </div>
    );
  }
  
  if (isPdf) {
    return (
      <div className="attachment-preview-item pdf" onClick={onClick}>
        <div className="pdf-icon">
          <span className="pdf-text">PDF</span>
        </div>
        <span className="attachment-name">{name}</span>
      </div>
    );
  }
  
  if (isAudio) {
    return (
      <div className="attachment-preview-item audio" onClick={onClick}>
        <div className="audio-icon">🎵</div>
        <span className="attachment-name">{name}</span>
      </div>
    );
  }
  
  return (
    <div className="attachment-preview-item file">
      <div className="file-icon-large">📄</div>
      <span className="attachment-name">{name}</span>
    </div>
  );
}

function AttachmentModal({ attachment, onClose }) {
  const { type, url, name, category } = attachment;
  
  const isImage = type?.startsWith('image/') || category === 'image';
  const isVideo = type?.startsWith('video/') || category === 'video';
  const isAudio = type?.startsWith('audio/') || category === 'audio';
  const isPdf = type?.includes('pdf') || category === 'pdf';
  
  return (
    <div className="attachment-modal-overlay" onClick={onClose}>
      <div className="attachment-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <button className="modal-close-btn" onClick={onClose}>×</button>
          <h3>{name}</h3>
          <a href={url} download={name} className="btn-download-attachment" title="Download file">
            📥 Download
          </a>
        </div>
        <div className="attachment-modal-body">
          {isImage && (
            <img src={url} alt={name} className="full-preview-image" />
          )}
          {isVideo && (
            <video src={url} controls autoPlay className="full-preview-video">
              Your browser does not support the video tag.
            </video>
          )}
          {isPdf && (
            <embed 
              src={url} 
              type="application/pdf" 
              className="pdf-preview-frame" 
              width="100%" 
              height="100%"
            />
          )}
          {isAudio && (
            <div className="audio-preview-container">
              <div className="audio-icon-large">🎵</div>
              <audio src={url} controls autoPlay className="audio-preview" />
            </div>
          )}
          {!isImage && !isVideo && !isPdf && !isAudio && (
            <div className="no-preview">
              <p>No preview available for this file type.</p>
              <a href={url} download={name} className="btn-submit">Download to View</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TaskCard({ task, onEdit, onDelete }) {
  const [previewAttachment, setPreviewAttachment] = useState(null);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="task-card"
        data-testid={`task-card-${task.id}`}
        {...attributes}
        {...listeners}
      >
        <div className="task-header">
          <span 
            className="priority-badge" 
            style={{ backgroundColor: priorityColors[task.priority] }}
            data-testid="priority-badge"
          >
            {task.priority}
          </span>
          <span className="category-tag" data-testid="category-tag">
            {categoryIcons[task.category]} {task.category}
          </span>
        </div>
        
        <h4 className="task-title">{task.title}</h4>
        
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        
        {task.attachments && task.attachments.length > 0 && (
          <div className="task-attachments" data-testid="attachments">
            {task.attachments.map((attachment, index) => (
              <AttachmentPreview 
                key={index} 
                attachment={attachment} 
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewAttachment(attachment);
                }}
              />
            ))}
            {task.attachments.length > 3 && (
              <div className="more-attachments">
                +{task.attachments.length - 3} more
              </div>
            )}
          </div>
        )}
        
        <div className="task-actions">
          <button 
            className="btn-edit" 
            onClick={(e) => { e.stopPropagation(); onEdit(task); }}
            data-testid="edit-btn"
          >
            ✏️ Edit
          </button>
          <button 
            className="btn-delete" 
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            data-testid="delete-btn"
          >
            🗑️ Delete
          </button>
        </div>
      </div>
      
      {previewAttachment && (
        <AttachmentModal 
          attachment={previewAttachment} 
          onClose={() => setPreviewAttachment(null)} 
        />
      )}
    </>
  );
}
