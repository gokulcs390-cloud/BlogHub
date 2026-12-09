
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Navigate } from "react-router-dom";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("access");
  const isAdmin = sessionStorage.getItem("isAdmin") === "true";

  // Fetch all registered users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/api/admin/users/",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setUsers(response.data);
      } catch (err) {
        setError("Unable to load users. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (token && isAdmin) {
      fetchUsers();
    }
  }, [token, isAdmin]);

  // Delete user
  const handleDelete = async (userId, username) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${username}?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/users/${userId}/delete/`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("User deleted successfully!");

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user.id !== userId)
      );

    } catch (error) {
      alert(
        error.response?.data?.error ||
        "Unable to delete user."
      );
    }
  };

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (loading) {
    return <h2>Loading Admin Dashboard...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>
      <p>Manage BlogHub registered users</p>

      <div className="admin-stats">
        <div className="admin-card">
          <h3>Total Users</h3>
          <h1>{users.length}</h1>
        </div>
      </div>

      <h2>Registered Users</h2>

      <div className="admin-table-container">

        <table className="admin-table">

          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Date Joined</th>
              <th>Last Login</th>
              <th>Status</th>
              <th>Role</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>

                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.email}</td>

                <td>
                  {new Date(user.date_joined).toLocaleDateString()}
                </td>

                <td>
                  {user.last_login
                    ? new Date(user.last_login).toLocaleString()
                    : "Never"}
                </td>

                <td>
                  {user.is_active ? "Active" : "Inactive"}
                </td>

                <td>
                  {user.is_staff ? "Admin" : "User"}
                </td>

                <td>
                  {!user.is_staff && (
                    <button
                      className="delete-user-btn"
                      onClick={() =>
                        handleDelete(user.id, user.username)
                      }
                    >
                      Delete
                    </button>
                  )}
                </td>

              </tr>
            ))}
          </tbody>

        </table>

        {users.length === 0 && <p>No users found.</p>}

      </div>

    </div>
  );
}

export default AdminDashboard;
