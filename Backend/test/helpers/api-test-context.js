import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import dotenv from "dotenv";
import { after, before } from "node:test";
import mongoose from "mongoose";

dotenv.config();

let app;
let User;
let Event;
let Booking;
let server;
let baseUrl;
const userIds = [];
const eventIds = [];
const bookingIds = [];

export const setupApiTest = () => {
  before(async () => {
    const testUri = process.env.MONGODB_TEST_URI;
    assert.ok(testUri, "Set MONGODB_TEST_URI to an isolated Atlas test database");

    const databaseName = new URL(testUri).pathname.replace(/^\/+/, "");
    assert.match(databaseName, /test/i, "The MongoDB database name must include 'test'");

    const appModule = await import("../../src/app.js");
    const userModule = await import("../../src/models/user.model.js");
    const eventModule = await import("../../src/models/event.model.js");
    const bookingModule = await import("../../src/models/booking.model.js");

    app = appModule.default;
    User = userModule.User;
    Event = eventModule.Event;
    Booking = bookingModule.Booking;

    await mongoose.connect(testUri);
    await Promise.all([User.init(), Event.init(), Booking.init()]);

    server = app.listen(0);
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (Booking && bookingIds.length > 0) {
      await Booking.deleteMany({ _id: { $in: bookingIds } });
    }
    if (Event && eventIds.length > 0) {
      await Event.deleteMany({ _id: { $in: eventIds } });
    }
    if (User && userIds.length > 0) {
      await User.deleteMany({ _id: { $in: userIds } });
    }
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
    await mongoose.disconnect();
  });

  const api = async (method, path, body, token) => {
    const headers = {};
    if (body !== undefined) {
      headers["content-type"] = "application/json";
    }
    if (token) {
      if (token.startsWith("token=")) {
        headers.cookie = token;
      } else {
        headers.authorization = `Bearer ${token}`;
      }
    }

    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    const responseBody = text ? JSON.parse(text) : {};

    if (responseBody.user && responseBody.user._id) {
      userIds.push(responseBody.user._id);
    }
    if (responseBody.event && responseBody.event._id) {
      eventIds.push(responseBody.event._id);
    }
    if (responseBody.booking && responseBody.booking._id) {
      bookingIds.push(responseBody.booking._id);
    }

    const setCookie = response.headers.get("set-cookie");
    return {
      status: response.status,
      body: responseBody,
      cookie: setCookie?.split(";", 1)[0],
      setCookie,
    };
  };

  const createUser = async () => {
    const suffix = randomUUID().replace(/-/g, "");
    const credentials = {
      name: "Ticket Test User",
      email: `user-${suffix}@example.test`,
      password: "TestPassword123!",
    };
    const registration = await api("POST", "/api/auth/register", credentials);
    assert.equal(registration.status, 201, JSON.stringify(registration.body));

    const login = await api("POST", "/api/auth/login", credentials);
    assert.equal(login.status, 200, JSON.stringify(login.body));

    return {
      ...credentials,
      token: login.cookie,
      user: login.body.user,
    };
  };

  const createAdmin = async () => {
    const admin = await createUser();
    await User.updateOne({ _id: admin.user._id }, { $set: { role: "admin" } });

    const login = await api("POST", "/api/auth/login", admin);
    assert.equal(login.status, 200, JSON.stringify(login.body));

    return { ...admin, token: login.body.token, user: login.body.user };
  };

  const createEvent = async (adminToken, overrides) => {
    const suffix = randomUUID().replace(/-/g, "");
    const payload = {
      eventCode: `EVT-${suffix}`,
      name: `Test Event ${suffix}`,
      venue: "Test Venue",
      category: "concert",
      startsAt: new Date(Date.now() + 86_400_000).toISOString(),
      ticketPrice: 25,
      availableSeats: 10,
      ...overrides,
    };
    const response = await api("POST", "/api/events", payload, adminToken);
    assert.equal(response.status, 201, JSON.stringify(response.body));
    return response.body.event;
  };

  return {
    api,
    createAdmin,
    createEvent,
    createUser,
    getModels: () => ({ User, Event, Booking }),
  };
};

export const uniqueValue = (prefix) => `${prefix}-${randomUUID().replace(/-/g, "")}`;
