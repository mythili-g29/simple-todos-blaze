import { Template } from 'meteor/templating';
import { TasksCollection } from '../api/TasksCollection';
import { ReactiveDict } from 'meteor/reactive-dict';
import { Meteor } from 'meteor/meteor';

import './App.html';
import './Task.js';
import './Login.js';

const HIDE_COMPLETED_STRING = "hideCompleted";

/* ---------------- INIT ---------------- */
Template.mainContainer.onCreated(function () {
  this.state = new ReactiveDict();
});

/* ---------------- HELPERS ---------------- */
Template.mainContainer.helpers({

  tasks() {
    const instance = Template.instance();
    const hideCompleted = instance.state.get(HIDE_COMPLETED_STRING);

    const user = Meteor.user();

    if (!user || !user._id) {
      return [];
    }

    const baseFilter = {
      userId: user._id,
    };

    const hideCompletedFilter = {
      userId: user._id,
      isChecked: { $ne: true },
    };

    const filter = hideCompleted ? hideCompletedFilter : baseFilter;

    return TasksCollection.find(filter, {
      sort: { createdAt: -1 },
    });
  },

  hideCompleted() {
    return Template.instance().state.get(HIDE_COMPLETED_STRING);
  },

  incompleteCount() {
    const user = Meteor.user();

    if (!user || !user._id) {
      return '';
    }

    const count = TasksCollection.find({
      userId: user._id,
      isChecked: { $ne: true },
    }).count();

    return count ? `(${count})` : '';
  },

  isUserLogged() {
    return !!Meteor.user();
  },

  getUser() {
    return Meteor.user();
  }

});

/* ---------------- EVENTS ---------------- */
Template.mainContainer.events({

  "submit .task-form"(event) {
    event.preventDefault();

    const text = event.target.text.value;
    const category = event.target.category.value; // ✅ ADDED
    const user = Meteor.user();

    if (!user || !user._id) return;

    TasksCollection.insert({
      text,
      category,          // ✅ SAVE CATEGORY
      userId: user._id,
      createdAt: new Date(),
      isChecked: false,
    });

    event.target.text.value = '';
  },

  "click #hide-completed-button"(event, instance) {
    const current = instance.state.get(HIDE_COMPLETED_STRING);
    instance.state.set(HIDE_COMPLETED_STRING, !current);
  },

  "click .user"() {
    Meteor.logout();
  }

});

/* ---------------- LOGIN ---------------- */
Template.login.events({

  "submit .login-form"(e) {
    e.preventDefault();

    const username = e.target.username.value;
    const password = e.target.password.value;

    Meteor.loginWithPassword(username, password);
  }

});