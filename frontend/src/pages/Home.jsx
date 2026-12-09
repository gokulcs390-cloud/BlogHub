
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api/posts/';

function Home() {

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(API);
      setBlogs(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setError('Unable to load blog posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const deleteBlog = async (id) => {

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this blog?'
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}${id}/`);

      alert('Blog deleted successfully!');

      fetchBlogs();

    } catch (error) {
      console.error(error);
      alert('Unable to delete blog.');
    }
  };

  if (loading) {
    return <h2>Loading Blogs...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div className="container">

      <nav className="navbar">
        <h2>BlogHub</h2>

        <Link to="/add" className="add-btn">
          + Add New Blog
        </Link>
      </nav>

      <h1>Latest Blog Posts</h1>

      {blogs.length === 0 ? (

        <h3>No Blog Posts Available. Add Your First Blog!</h3>

      ) : (

        <div className="blog-grid">

          {blogs.map((blog) => (

            <div className="blog-card" key={blog.id}>

              <img
                src={blog.image}
                alt={blog.title}
                className="blog-image"
              />

              <div className="blog-content">

                <h2>{blog.title}</h2>

                <p>
                  {blog.description?.slice(0, 120)}
                  {blog.description?.length > 120 ? '...' : ''}
                </p>

                <small>
                  {new Date(
                    blog.publish_date
                  ).toLocaleDateString()}
                </small>

                <div className="actions">

                  <Link to={`/blog/${blog.id}`}>
                    Read More
                  </Link>

                  <Link to={`/edit/${blog.id}`}>
                    Edit
                  </Link>

                  <button
                    onClick={() => deleteBlog(blog.id)}
                  >
                    Delete
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default Home;
