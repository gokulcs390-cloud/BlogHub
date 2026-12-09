
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

function BlogDetails() {

  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {

    setBlog(null);

    axios.get(`http://127.0.0.1:8000/api/posts/${id}/`)
      .then(response => setBlog(response.data))
      .catch(error => console.error(error));

  }, [id]);

  if (!blog) {
    return <h2>Loading Blog...</h2>;
  }

  // Main image + Additional gallery images
  const images = [
    ...(blog.image ? [{
      id: 'main',
      url: blog.image
    }] : []),

    ...(blog.gallery_images || []).map(item => ({
      id: item.id,
      url: item.image
    }))
  ];

  // Open selected image
  const openImage = (index) => {
    setSelectedImage(index);
  };

  // Close image viewer
  const closeImage = () => {
    setSelectedImage(null);
  };

  // Next image
  const nextImage = () => {
    setSelectedImage(previous =>
      (previous + 1) % images.length
    );
  };

  // Previous image
  const previousImage = () => {
    setSelectedImage(previous =>
      (previous - 1 + images.length) % images.length
    );
  };

  return (

    <div className="details-container">

      <Link to="/" className="back-link">
        ← Back to Home
      </Link>

      <h1>{blog.title}</h1>

      <p className="date">
        Published on: {
          new Date(blog.publish_date).toLocaleDateString()
        }
      </p>

      <p className="blog-description">
        {blog.description}
      </p>

      {/* Image Gallery */}

      <h2 className="gallery-heading">
        Blog Image Gallery
      </h2>

      <div className="blog-gallery">

        {images.map((item, index) => (

          <div
            className="gallery-item"
            key={item.id}
            onClick={() => openImage(index)}
          >

            <img
              src={item.url}
              alt={`${blog.title} ${index + 1}`}
            />

          </div>

        ))}

      </div>

      {images.length === 0 && (
        <p>No images available.</p>
      )}

      {/* Fullscreen Image Viewer */}

      {selectedImage !== null && (

        <div
          className="image-viewer"
          onClick={closeImage}
        >

          <button
            className="close-viewer"
            onClick={closeImage}
          >
            ×
          </button>

          <button
            className="gallery-nav previous"
            onClick={(e) => {
              e.stopPropagation();
              previousImage();
            }}
          >
            ❮
          </button>

          <img
            src={images[selectedImage].url}
            alt="Selected gallery"
            className="fullscreen-image"
            onClick={e => e.stopPropagation()}
          />

          <button
            className="gallery-nav next"
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
          >
            ❯
          </button>

          <p className="image-counter">
            {selectedImage + 1} / {images.length}
          </p>

        </div>

      )}

    </div>

  );

}

export default BlogDetails;
