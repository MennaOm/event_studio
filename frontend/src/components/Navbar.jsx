import { Link } from "react-router-dom"

function Navbar() {
  return (
    <nav className="bg-primary text-white p-4 flex justify-between">
      <h1 className="text-lg font-bold">EventX Studio</h1>
      <div className="space-x-4">
        <Link to="/">Home</Link>
        <Link to="/events">Events</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/login">Login</Link>
      </div>
    </nav>
  )
}

export default Navbar
