import { useEffect, useState } from "react"
import axios from "../utils/api"

function Events() {
  const [events, setEvents] = useState([])

  useEffect(() => {
    const fetchEvents = async () => {
      const { data } = await axios.get("/events")
      setEvents(data)
    }
    fetchEvents()
  }, [])

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">All Events</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {events.map((event) => (
          <div key={event._id} className="bg-white p-4 shadow rounded">
            <h3 className="font-bold">{event.title}</h3>
            <p>{event.description}</p>
            <p className="text-sm text-gray-500">{new Date(event.date).toDateString()}</p>
            <p className="font-semibold">${event.price}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Events
