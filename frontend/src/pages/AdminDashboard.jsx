import React, { useEffect, useState } from "react";
import api from "../api/axios";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [ticketsPerEvent, setTicketsPerEvent] = useState([]);
  const [revenuePerEvent, setRevenuePerEvent] = useState([]);
  const [ticketsOverTime, setTicketsOverTime] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ticketsRes, revenueRes, overTimeRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/tickets-per-event"),
          api.get("/admin/revenue-per-event"),
          api.get("/admin/tickets-over-time"),
        ]);
        setStats(statsRes.data);
        setTicketsPerEvent(ticketsRes.data);
        setRevenuePerEvent(revenueRes.data);
        setTicketsOverTime(overTimeRes.data);
      } catch (e) {
        setErr(e.response?.data?.msg || "Failed to load dashboard data");
      }
    };
    fetchData();
  }, []);

  const handleExport = async (type) => {
    try {
      const res = await api.get(`/admin/export/${type}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", type === "csv" ? "report.csv" : "report.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      alert("Export failed");
    }
  };

  if (err) return <div className="alert alert-danger">{err}</div>;

  return (
    <div className="container mt-4">
      <h2>Admin Dashboard</h2>

      {/* Stats Cards */}
      {!stats ? (
        <p>Loading...</p>
      ) : (
        <div className="row mt-3">
          <div className="col-md-3">
            <div className="card text-white bg-primary mb-3">
              <div className="card-body">
                <h5 className="card-title">Total Events</h5>
                <p className="card-text">{stats.events}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-success mb-3">
              <div className="card-body">
                <h5 className="card-title">Tickets Sold</h5>
                <p className="card-text">{stats.tickets}</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-warning mb-3">
              <div className="card-body">
                <h5 className="card-title">Revenue</h5>
                <p className="card-text">${stats.revenue}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="row mt-4">
        <div className="col-md-6">
          <h5>Tickets per Event</h5>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ticketsPerEvent}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="eventTitle" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="tickets" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="col-md-6">
          <h5>Revenue per Event</h5>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={revenuePerEvent} dataKey="revenue" nameKey="eventTitle" cx="50%" cy="50%" outerRadius={100}>
                {revenuePerEvent.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={["#0088FE", "#00C49F", "#FFBB28", "#FF8042"][index % 4]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-12">
          <h5>Tickets Sold Over Time</h5>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ticketsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="tickets" stroke="#82ca9d" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Export Buttons */}
      <div className="mt-4">
        <h5>Export Reports</h5>
        <button className="btn btn-outline-primary me-2" onClick={() => handleExport("csv")}>
          Export CSV
        </button>
        <button className="btn btn-outline-success" onClick={() => handleExport("excel")}>
          Export Excel
        </button>
      </div>
    </div>
  );
}
