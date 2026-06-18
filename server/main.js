import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { TasksCollection } from '/imports/api/TasksCollection';

const SEED_USERNAME = 'meteorite';
const SEED_PASSWORD = 'password';

Meteor.startup(async () => {

  // ✅ ensure user exists
  let user = await Meteor.users.findOneAsync({ username: SEED_USERNAME });

  if (!user) {
    await Accounts.createUserAsync({
      username: SEED_USERNAME,
      password: SEED_PASSWORD,
    });

    user = await Meteor.users.findOneAsync({ username: SEED_USERNAME });
  }

  console.log("Seed user:", user?.username);

  // ⚠️ IMPORTANT: check tasks
  const count = await TasksCollection.find().countAsync();

  console.log("Task count:", count);

  if (count === 0) {
    const tasks = [
      'First Task',
      'Second Task',
      'Third Task',
      'Fourth Task',
      'Fifth Task',
    ];

    for (const text of tasks) {
      await TasksCollection.insertAsync({
        text,
        userId: user._id,
        createdAt: new Date(),
      });
    }

    console.log("Tasks inserted");
  }
});