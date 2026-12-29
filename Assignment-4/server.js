const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLString,
  GraphQLInt,
  GraphQLID,
} = require('graphql');

// -------------------- In-Memory Data --------------------
const trains = [
  {
    id: '1',
    trainNumber: '12951',
    name: 'Rajdhani Express',
    source: 'Delhi',
    destination: 'Mumbai',
    availableSeats: 5,
  },
  {
    id: '2',
    trainNumber: '12002',
    name: 'Shatabdi Express',
    source: 'Delhi',
    destination: 'Mumbai',
    availableSeats: 0, // Useful for testing seat-availability error
  },
  {
    id: '3',
    trainNumber: '12259',
    name: 'Duronto Express',
    source: 'Delhi',
    destination: 'Kolkata',
    availableSeats: 3,
  },
];

const passengers = [
  { id: '1', name: 'Aarav Sharma', age: 24 },
  { id: '2', name: 'Priya Verma', age: 22 },
];

const bookings = [
  {
    pnr: 'PNR1001',
    trainId: '1',
    passengerId: '1',
    seatClass: 'AC_2',
    status: 'CONFIRMED',
  },
];

let pnrCounter = 1001;
function generatePNR() {
  pnrCounter += 1;
  return `PNR${pnrCounter}`;
}

function createGraphQLError(message, code) {
  const err = new Error(message);
  err.code = code;
  return err;
}

// -------------------- GraphQL Types & Enum --------------------
const SeatClassEnum = new GraphQLEnumType({
  name: 'SeatClass',
  values: {
    SLEEPER: { value: 'SLEEPER' },
    AC_3: { value: 'AC_3' },
    AC_2: { value: 'AC_2' },
  },
});

const TrainType = new GraphQLObjectType({
  name: 'Train',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    trainNumber: { type: new GraphQLNonNull(GraphQLString) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    source: { type: new GraphQLNonNull(GraphQLString) },
    destination: { type: new GraphQLNonNull(GraphQLString) },
    availableSeats: { type: new GraphQLNonNull(GraphQLInt) },
  }),
});

const PassengerType = new GraphQLObjectType({
  name: 'Passenger',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    bookings: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(BookingType))),
      resolve(parent) {
        return bookings.filter((b) => b.passengerId === parent.id);
      },
    },
  }),
});

const BookingType = new GraphQLObjectType({
  name: 'Booking',
  fields: () => ({
    pnr: { type: new GraphQLNonNull(GraphQLString) },
    train: {
      type: new GraphQLNonNull(TrainType),
      resolve(parent) {
        return trains.find((t) => t.id === parent.trainId);
      },
    },
    passenger: {
      type: new GraphQLNonNull(PassengerType),
      resolve(parent) {
        return passengers.find((p) => p.id === parent.passengerId);
      },
    },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
    status: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

const BookingInputType = new GraphQLInputObjectType({
  name: 'BookingInput',
  fields: {
    trainId: { type: new GraphQLNonNull(GraphQLID) },
    passengerId: { type: new GraphQLNonNull(GraphQLID) },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
  },
});

// -------------------- Queries --------------------
const RootQuery = new GraphQLObjectType({
  name: 'Query',
  fields: {
    searchTrains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      args: {
        source: { type: new GraphQLNonNull(GraphQLString) },
        destination: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve(_, { source, destination }) {
        return trains.filter(
          (t) =>
            t.source.toLowerCase() === source.trim().toLowerCase() &&
            t.destination.toLowerCase() === destination.trim().toLowerCase()
        );
      },
    },
    bookingByPNR: {
      type: BookingType,
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve(_, { pnr }) {
        const booking = bookings.find(
          (b) => b.pnr.toUpperCase() === pnr.trim().toUpperCase()
        );
        if (!booking) {
          throw createGraphQLError(
            `Booking with PNR "${pnr}" not found.`,
            'BOOKING_NOT_FOUND'
          );
        }
        return booking;
      },
    },
    allTrains: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(TrainType))),
      resolve: () => trains,
    },
    allPassengers: {
      type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PassengerType))),
      resolve: () => passengers,
    },
  },
});

// -------------------- Mutations --------------------
const RootMutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    bookTicket: {
      type: new GraphQLNonNull(BookingType),
      args: {
        input: { type: new GraphQLNonNull(BookingInputType) },
      },
      resolve(_, { input }) {
        const { trainId, passengerId, seatClass } = input;

        const train = trains.find((t) => t.id === trainId);
        if (!train) {
          throw createGraphQLError(
            `Train with ID "${trainId}" not found.`,
            'TRAIN_NOT_FOUND'
          );
        }

        const passenger = passengers.find((p) => p.id === passengerId);
        if (!passenger) {
          throw createGraphQLError(
            `Passenger with ID "${passengerId}" not found.`,
            'PASSENGER_NOT_FOUND'
          );
        }

        if (train.availableSeats <= 0) {
          throw createGraphQLError(
            `Booking failed: No seats available on ${train.name} (${train.trainNumber}).`,
            'NO_SEATS_AVAILABLE'
          );
        }

        train.availableSeats -= 1;

        const newBooking = {
          pnr: generatePNR(),
          trainId: train.id,
          passengerId: passenger.id,
          seatClass,
          status: 'CONFIRMED',
        };

        bookings.push(newBooking);
        return newBooking;
      },
    },
    cancelTicket: {
      type: new GraphQLNonNull(BookingType),
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve(_, { pnr }) {
        const booking = bookings.find(
          (b) => b.pnr.toUpperCase() === pnr.trim().toUpperCase()
        );
        if (!booking) {
          throw createGraphQLError(
            `Booking with PNR "${pnr}" not found.`,
            'BOOKING_NOT_FOUND'
          );
        }

        if (booking.status === 'CANCELLED') {
          throw createGraphQLError(
            `Booking "${booking.pnr}" is already cancelled.`,
            'ALREADY_CANCELLED'
          );
        }

        booking.status = 'CANCELLED';
        const train = trains.find((t) => t.id === booking.trainId);
        if (train) {
          train.availableSeats += 1;
        }

        return booking;
      },
    },
  },
});

const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});

// -------------------- Express Server --------------------
const app = express();
const PORT = 4000;

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    graphiql: true,
    customFormatErrorFn: (err) => ({
      message: err.message,
      code: err.originalError?.code || 'GRAPHQL_ERROR',
      path: err.path,
    }),
  })
);

app.listen(PORT, () => {
  console.log(`GraphQL server running at http://localhost:${PORT}/graphql`);
});
