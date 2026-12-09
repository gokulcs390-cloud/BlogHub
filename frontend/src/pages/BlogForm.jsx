
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api/posts/';

function BlogForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Load existing blog details in Edit mode
  useEffect(() => {
    if (isEdit) {
      axios.get(`${API}${id}/`)
        .then(response => {
          setTitle(response.data.title);
          setDescription(response.data.description);
          setExistingImages(response.data.gallery_images || []);
        })
        .catch(error => {
          console.error('Error loading blog:', error);
          setErrors({ general: 'Unable to load blog details.' });
        });
    }
  }, [id, isEdit]);

  // Validate image
  const validateImage = (file) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      return `${file.name}: Only JPG, PNG and WEBP images are allowed.`;
    }

    if (file.size > 5 * 1024 * 1024) {
      return `${file.name}: Image must be smaller than 5 MB.`;
    }

    return null;
  };

  // Main image selection
  const handleMainImageChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    const error = validateImage(selectedFile);

    if (error) {
      setErrors(prev => ({ ...prev, image: error }));
      e.target.value = '';
      return;
    }

    setImage(selectedFile);
    setErrors(prev => ({ ...prev, image: '' }));
  };

  // Additional images selection
  const handleGalleryChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    const validFiles = [];
    let errorMessage = '';

    selectedFiles.forEach(file => {
      const error = validateImage(file);

      if (error) {
        errorMessage = error;
      } else {
        validFiles.push(file);
      }
    });

    setGalleryImages(prev => [...prev, ...validFiles]);

    setErrors(prev => ({
      ...prev,
      gallery: errorMessage
    }));

    e.target.value = '';
  };

  // Remove selected additional image before submitting
  const removeGalleryImage = (index) => {
    setGalleryImages(prev =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Submit blog
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Minimum 3 characters required';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!isEdit && !image) {
      newErrors.image = 'Please select a main image';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const formData = new FormData();

    formData.append('title', title.trim());
    formData.append('description', description.trim());

    if (image) {
      formData.append('image', image);
    }

    // Additional images work in both Add and Edit modes
    galleryImages.forEach(file => {
      formData.append('uploaded_images', file);
    });

    try {
      setLoading(true);

      const token = sessionStorage.getItem('access');

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      if (isEdit) {
        await axios.patch(
          `${API}${id}/`,
          formData,
          config
        );

        alert('Blog updated successfully!');
      } else {
        await axios.post(
          API,
          formData,
          config
        );

        alert('Blog added successfully!');
      }

      navigate('/');
    } catch (error) {
      console.error('FULL ERROR:', error);
      console.error('BACKEND RESPONSE:', error.response?.data);

      setErrors({
        general:
          JSON.stringify(error.response?.data) ||
          error.message ||
          'Something went wrong'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">

      <h1>{isEdit ? 'Edit Blog' : 'Add New Blog'}</h1>

      <form onSubmit={handleSubmit}>

        <label>Blog Title</label>

        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Enter blog title"
        />

        {errors.title && (
          <p className="error">{errors.title}</p>
        )}

        <label>Description</label>

        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Enter blog description"
          rows="6"
        />

        {errors.description && (
          <p className="error">{errors.description}</p>
        )}

        <label>Upload Main Blog Image</label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleMainImageChange}
        />

        {errors.image && (
          <p className="error">{errors.image}</p>
        )}

        {image && (
          <p>Selected main image: {image.name}</p>
        )}

        <label>Upload Additional Blog Images</label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleGalleryChange}
        />

        {errors.gallery && (
          <p className="error">{errors.gallery}</p>
        )}

        {/* Existing gallery images */}
        {isEdit && existingImages.length > 0 && (
          <div>
            <h3>Existing Additional Images</h3>

            <div className="blog-gallery">
              {existingImages.map(item => (
                <div className="gallery-item" key={item.id}>
                  <img
                    src={item.image}
                    alt="Existing blog"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Newly selected images */}
        {galleryImages.length > 0 && (
          <div>
            <h3>Newly Selected Images</h3>

            {galleryImages.map((file, index) => (
              <div key={`${file.name}-${index}`}>
                <span>{file.name}</span>

                <button
                  type="button"
                  onClick={() => removeGalleryImage(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {errors.general && (
          <p className="error">{errors.general}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Please wait...'
            : isEdit
              ? 'Update Blog'
              : 'Publish Blog'}
        </button>

      </form>
    </div>
  );
}

export default BlogForm;
