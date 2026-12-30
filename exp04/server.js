const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();
const PORT = 4000;

const schema = buildSchema(`
  type Query {
    hello: String
    student: Student
  }

  type Student {
    name: String
    branch: String
    semester: Int
  }
`);

const root = {
  hello: () => 'Hello from GraphQL API!',
  student: () => ({
    name: 'Ruchi Kumari',
    branch: 'CSE',
    semester: 3
  })
};

app.use('/graphql', graphqlHTTP({
  schema: schema,
  rootValue: root,
  graphiql: true
}));

app.listen(PORT, () => {
  console.log(`GraphQL server running at http://localhost:${PORT}/graphql`);
});
