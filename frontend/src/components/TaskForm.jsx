import React, { useState, useRef } from 'react';

const PRIORITIES = ['low', 'medium', 'high'];
const CATEGORIES = ['bug', 'feature', 'enhancement'];

const ALLOWED_TYPES = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/gif': 'image',
  'image/webp': 'image',
  'image/svg+xml': 'image',
  'video/mp4': 'video',
  'video/webm': 'video',
  'video/ogg': 'video',
  'video/quicktime': 'video',
  'video/x-msvideo': 'video',
  'audio/mpeg': 'audio',
  'audio/mp3': 'audio',
  'audio/wav': 'audio',
  'audio/ogg': 'audio',
  'audio/x-wav': 'audio',
  'application/pdf': 'pdf'
};

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.mp4', '.webm', '.ogg', '.mov', '.avi', '.mp3', '.wav', '.pdf'];

function getFileCategory(file) {
  const mimeCategory = ALLOWED_TYPES[file.type];
  if (mimeCategory) return mimeCategory;
  
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(ext)) return 'image';
  if (['.mp4', '.webm', '.ogg', '.mov', '.avi'].includes(ext)) return 'video';
  if (['.mp3', '.wav'].includes(ext)) return 'audio';
  if (ext === '.pdf') return 'pdf';
  
  return null;
}

function AttachmentFormPreview({ attachment, onRemove }) {
  const { type, url, name, category } = attachment;
  
  const isImage = type?.startsWith('image/') || category === 'image';
  const isVideo = type?.startsWith('video/') || category === 'video';
  const isAudio = type?.startsWith('audio/') || category === 'audio';
  const isPdf = type === 'application/pdf' || category === 'pdf';
  
  if (isImage) {
    return (
      <div className="attachment-form-item">
        <img src={url} alt={name} className="attachment-thumb-large" />
        <span className="attachment-form-name">{name}</span>
        <button type="button" className="btn-remove" onClick={onRemove}>×</button>
      </div>
    );
  }
  
  if (isVideo) {
    return (
      <div className="attachment-form-item">
        <div className="attachment-thumb-video">
          <video src={url} muted />
          <span className="video-badge">▶️</span>
        </div>
        <span className="attachment-form-name">{name}</span>
        <button type="button" className="btn-remove" onClick={onRemove}>×</button>
      </div>
    );
  }
  
  if (isPdf) {
    return (
      <div className="attachment-form-item">
        <div className="attachment-thumb-pdf">
          <span>PDF</span>
        </div>
        <span className="attachment-form-name">{name}</span>
        <button type="button" className="btn-remove" onClick={onRemove}>×</button>
      </div>
    );
  }
  
  if (isAudio) {
    return (
      <div className="attachment-form-item">
        <div className="attachment-thumb-audio">🎵</div>
        <span className="attachment-form-name">{name}</span>
        <button type="button" className="btn-remove" onClick={onRemove}>×</button>
      </div>
    );
  }
  
  return (
    <div className="attachment-form-item">
      <div className="attachment-thumb-file">📄</div>
      <span className="attachment-form-name">{name}</span>
      <button type="button" className="btn-remove" onClick={onRemove}>×</button>
    </div>
  );
}

export default function TaskForm({ task, onSubmit, onCancel }) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [category, setCategory] = useState(task?.category || 'feature');
  const [attachments, setAttachments] = useState(task?.attachments || []);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const invalidFiles = [];
    
    files.forEach(file => {
      const category = getFileCategory(file);
      if (category) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const fileType = file.type || `${category}/*`;
          setAttachments(prev => [...prev, {
            name: file.name,
            type: fileType,
            category: category,
            url: event.target.result,
            size: file.size
          }]);
        };
        reader.readAsDataURL(file);
      } else {
        invalidFiles.push(file.name);
      }
    });
    
    if (invalidFiles.length > 0) {
      setError(`Invalid file format: ${invalidFiles.join(', ')}. Allowed: Images, Videos, Audio, PDF`);
    } else {
      setError('');
    }
    
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    
    onSubmit({
      ...(task?.id && { id: task.id }),
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      attachments,
      column: task?.column || 'todo'
    });
  };

  const acceptedTypes = Object.keys(ALLOWED_TYPES).join(',');

  return (
    <div className="modal-overlay" data-testid="task-form-modal">
      <div className="modal-content">
        <h2>{task?.id ? 'Edit Task' : 'Create New Task'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              data-testid="title-input"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
              rows={3}
              data-testid="description-input"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                data-testid="priority-select"
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                data-testid="category-select"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="form-group">
            <label>Attachments</label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept={acceptedTypes}
              style={{ display: 'none' }}
              data-testid="file-input"
            />
            <button
              type="button"
              className="btn-upload"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="upload-icon">📁</span>
              <span className="upload-text">Add Files</span>
              <span className="upload-hint">Images, Videos, Audio, PDF</span>
            </button>
            
            {attachments.length > 0 && (
              <div className="attachment-form-list">
                {attachments.map((att, index) => (
                  <AttachmentFormPreview 
                    key={index} 
                    attachment={att} 
                    onRemove={() => removeAttachment(index)} 
                  />
                ))}
              </div>
            )}
          </div>
          
          {error && <div className="error-message" data-testid="error-message">{error}</div>}
          
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" data-testid="submit-btn">
              {task?.id ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
