const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { faker } = require("@faker-js/faker");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Event = require("./models/Event");
const Ticket = require("./models/Ticket");

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(" MongoDB Connected...");

    await User.deleteMany();
    await Event.deleteMany();
    await Ticket.deleteMany();

    //  Admin user (manual hash)
    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
    });

    //  Some users (manual hash)
    const users = [];
    for (let i = 0; i < 5; i++) {
      users.push({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password: await bcrypt.hash("user123", 10),
        role: "user",
      });
    }
    const createdUsers = await User.insertMany(users);

    console.log(" Users added:", [
      admin.email,
      ...createdUsers.map((u) => u.email),
    ]);

    //  Events
    const events = [];
    for (let i = 0; i < 10; i++) {
      const capacity = faker.number.int({ min: 20, max: 100 });
      const seats = Array.from({ length: capacity }, (_, idx) => ({
        seatNumber: idx + 1,
        isBooked: false,
      }));

      events.push({
        title: faker.company.catchPhrase(),
        description: faker.lorem.paragraph(),
        date: faker.date.future(),
        venue: faker.location.city(),
        price: faker.number.int({ min: 50, max: 300 }),
        capacity,
        seats,
        organizerId: admin._id,
      });
    }
    const createdEvents = await Event.insertMany(events);
    console.log(" Events added:", createdEvents.length);

    //  Tickets
    const tickets = [];
    for (let i = 0; i < 20; i++) {
      const randomUser =
        createdUsers[faker.number.int({ min: 0, max: createdUsers.length - 1 })];
      const randomEvent =
        createdEvents[faker.number.int({ min: 0, max: createdEvents.length - 1 })];

      tickets.push({
        userId: randomUser._id,
        eventId: randomEvent._id,
        seatNumber: faker.number.int({ min: 1, max: randomEvent.capacity }),
        pricePaid: randomEvent.price,
        qrCode: faker.string.uuid(),
      });
    }
    await Ticket.insertMany(tickets);
    console.log(" Tickets added:", tickets.length);

    process.exit();
  } catch (err) {
    console.error(" Error seeding data:", err);
    process.exit(1);
  }
};

seedData();
