
import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000/api/posts/";

function Categories() {

  const [blogs, setBlogs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const categories = [
    "All",
    "Technology",
    "Education",
    "Lifestyle",
    "Travel",
    "Health",
    "Sports",
    "Food",
    "Finance",
    "Other"
  ];

  useEffect(() => {
    axios.get(API)
      .then((response) => {
        setBlogs(response.data);
      })
      .catch((error) => {
        console.error("Error loading blogs:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs
      : blogs.filter(
          (blog) =>
            blog.category?.toLowerCase() ===
            selectedCategory.toLowerCase()
        );

  return (
    <div className="categories-page">

      <h1>Explore Categories</h1>

      <p>Discover blogs based on your interests.</p>

      <div className="category-buttons">

        {categories.map((category) => (
          <button
            key={category}
            className={
              selectedCategory === category ? "active" : ""
            }
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}

      </div>

      <div className="category-blog-grid">

        {loading ? (
          <p>Loading blogs...</p>
        ) : filteredBlogs.length > 0 ? (

          filteredBlogs.map((blog) => (

            <div className="category-blog-card" key={blog.id}>

              {blog.image && (
                <img
                  src={blog.image}
                  alt={blog.title}
                />
              )}

              <div className="category-blog-content">

                <span>{blog.category}</span>

                <h3>{blog.title}</h3>

                <p>{blog.description}</p>

              </div>

            </div>

          ))

        ) : (

          <p>No blogs found in this category.</p>

        )}

      </div>

    </div>
  );
}

export default Categories;
